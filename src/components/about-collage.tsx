import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

import camera from '../assets/collage-camera.jpg'
import city from '../assets/collage-city.jpg'
import laptop from '../assets/collage-laptop.jpg'
import mountain from '../assets/collage-mountain.jpg'
import { useBucketList } from '../hooks/use-bucket-list'
import { BucketList } from './bucket-list'
import { cn } from '../lib/utils'

const PIN_COLORS: [string, string][] = [
  ['#ff6b5e', '#a50f18'],
  ['#ffd35c', '#b87900'],
  ['#7cb2ff', '#1c4bb8'],
  ['#78e3ad', '#11804a'],
  ['#f59ad0', '#a3246d'],
  ['#8a8a94', '#232329'],
]

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
const between = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Hangs from a push pin, sways in an idle breeze, and (unless `still`) swings away from the
 * pointer on hover or tap. With x/y/w it is placed on the board in collage widths (cqw);
 * without, it sits in normal flow.
 */
function Hanging({
  x,
  y,
  w,
  rotate,
  z,
  still,
  className,
  children,
}: {
  x?: number
  y?: number
  w?: number
  rotate: number
  z?: number
  still?: boolean
  className?: string
  children: ReactNode
}) {
  // Random per mount: pin colour, where it pierces, and the breeze rhythm.
  const [look] = useState(() => ({
    pin: pick(PIN_COLORS),
    pinX: between(42, 58),
    amp: still ? 0.3 : between(0.8, 1.6),
    dur: between(4.5, 7.5),
    delay: -between(0, 6),
  }))
  const gustRef = useRef<HTMLDivElement>(null)
  const lastGust = useRef(0)

  const blow = useCallback(
    (clientX: number) => {
      const el = gustRef.current
      const now = performance.now()
      if (still || !el || now - lastGust.current < 700) return
      lastGust.current = now
      const rect = el.getBoundingClientRect()
      // Air pushes the paper away from the side the pointer came from.
      const a = between(6, 10) * (clientX < rect.left + rect.width / 2 ? -1 : 1)
      el.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: `rotate(${a}deg)`, offset: 0.18 },
          { transform: `rotate(${-a * 0.55}deg)`, offset: 0.42 },
          { transform: `rotate(${a * 0.28}deg)`, offset: 0.64 },
          { transform: `rotate(${-a * 0.12}deg)`, offset: 0.82 },
          { transform: 'rotate(0deg)' },
        ],
        { duration: 1700, easing: 'ease-out' },
      )
    },
    [still],
  )

  const placed = x !== undefined
  const [light, dark] = look.pin

  return (
    <div
      className={cn(placed ? 'absolute left-(--x) top-(--y) w-(--w)' : 'relative', className)}
      style={
        {
          ...(placed ? { '--x': `${x}cqw`, '--y': `${y}cqw`, '--w': `${w}cqw` } : {}),
          zIndex: z,
        } as CSSProperties
      }
      onPointerEnter={(e) => e.pointerType === 'mouse' && blow(e.clientX)}
      onPointerDown={(e) => e.pointerType !== 'mouse' && blow(e.clientX)}
    >
      <div
        className="hang-sway"
        style={
          {
            '--r': `${rotate}deg`,
            '--a': `${look.amp}deg`,
            '--dur': `${look.dur}s`,
            '--delay': `${look.delay}s`,
            '--pin-x': `${look.pinX}%`,
          } as CSSProperties
        }
      >
        <div ref={gustRef} style={{ transformOrigin: `${look.pinX}% 0` }}>
          {children}
        </div>
      </div>

      {/* the pin stays put: everything above rotates around this exact point */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-0 z-10 h-[2.4cqw] min-h-2.5 w-[2.4cqw] min-w-2.5 -translate-x-1/2 -translate-y-[35%] rounded-full"
        style={{
          left: `${look.pinX}%`,
          background: `radial-gradient(circle at 34% 30%, rgba(255,255,255,0.85) 0 14%, ${light} 22%, ${dark} 100%)`,
          boxShadow: '1.5px 3px 3px rgba(0,0,0,0.35)',
        }}
      />
    </div>
  )
}

function Polaroid({
  src,
  alt,
  aspect,
  objectPosition,
}: {
  src: string
  alt: string
  aspect: string
  objectPosition?: string
}) {
  return (
    <div className="bg-white p-[1.2cqw] pb-[4cqw] shadow-[0_16px_30px_-16px_rgba(0,0,0,0.55)]">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        className={cn('block w-full select-none object-cover', aspect)}
        style={{ objectPosition }}
      />
    </div>
  )
}

export function AboutCollage({ className }: { className?: string }) {
  const list = useBucketList()
  const boardRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  // No breeze while the board is off screen.
  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setPaused(!entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={boardRef}
      data-paused={paused || undefined}
      className={cn('@container mx-auto w-full max-w-[620px]', className)}
    >
      <div className="relative h-[88cqw] @md:h-[92cqw]">
        <Hanging x={1} y={3} w={21} rotate={-5} z={30}>
          <div className="hand bg-paper px-[2.2cqw] py-[1.8cqw] text-right text-[4.2cqw] leading-[1.12] text-ink shadow-[0_10px_22px_-12px_rgba(0,0,0,0.45)]">
            Build
            <br />
            Explore
            <br />
            Repeat.
            <span className="ml-auto mt-[0.8cqw] block h-[0.45cqw] w-[70%] -skew-x-12 bg-red" />
          </div>
        </Hanging>

        <Hanging x={20} y={1} w={42} rotate={2} z={20}>
          <Polaroid src="/portrait.jpg" alt="Divyanshu Patel" aspect="aspect-[4/5]" objectPosition="50% 20%" />
        </Hanging>

        <Hanging x={63} y={2} w={26} rotate={6} z={10}>
          <Polaroid src={city} alt="City skyline at night" aspect="aspect-[7/9]" />
        </Hanging>

        <Hanging x={0} y={27} w={26} rotate={-4} z={25}>
          <Polaroid src={laptop} alt="Laptop with code at night" aspect="aspect-[9/7]" />
        </Hanging>

        <Hanging x={1} y={57} w={21} rotate={-4} z={30}>
          <div className="bg-[#f3e6b8] px-[2cqw] py-[2.2cqw] shadow-[0_12px_24px_-12px_rgba(0,0,0,0.45)]">
            <p className="hand text-[3.2cqw] leading-snug text-ink">
              Same Curiosity.
              <br />
              Different Horizons.
            </p>
          </div>
        </Hanging>

        <Hanging x={22} y={57} w={21} rotate={4} z={22}>
          <Polaroid src={mountain} alt="Snow capped mountain" aspect="aspect-square" />
        </Hanging>

        {/* On narrow boards the bucket list hangs below instead, and the camera takes its slot. */}
        <Hanging
          x={42}
          y={60}
          w={22}
          rotate={-6}
          z={15}
          className="@max-md:left-[64cqw] @max-md:top-[42cqw] @max-md:w-[25cqw]"
        >
          <Polaroid src={camera} alt="Mirrorless camera" aspect="aspect-[8/7]" />
        </Hanging>

        <Hanging x={61} y={38} w={38} rotate={-2} z={35} still className="@max-md:hidden">
          <BucketList list={list} style={{ '--u': '1cqw' } as CSSProperties} />
        </Hanging>
      </div>

      <Hanging rotate={-1.5} still className="mx-auto mt-2 w-full max-w-[340px] @md:hidden">
        <BucketList list={list} style={{ '--u': '6.2px' } as CSSProperties} />
      </Hanging>
    </div>
  )
}
