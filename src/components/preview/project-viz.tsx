import type { CSSProperties, ReactNode } from 'react'

import type { VizName } from '../../data/projects'

// Shared palette for the research diagrams, tuned for the dark preview screen.
const LINE = 'rgba(255,255,255,0.16)'
const SOFT = 'rgba(255,255,255,0.45)'
const TEXT = 'rgba(255,255,255,0.6)'
const RED = '#ef3b32'

const anim = (name: string, dur: number, delay = 0, extra: CSSProperties = {}): CSSProperties => ({
  animation: `${name} ${dur}s ${delay}s infinite ease-in-out both`,
  transformBox: 'fill-box',
  ...extra,
})

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className="absolute inset-0 h-full w-full"
    >
      {children}
    </svg>
  )
}

function Label({ x, y, children, anchor = 'start', fill = TEXT }: {
  x: number
  y: number
  children: ReactNode
  anchor?: 'start' | 'end' | 'middle'
  fill?: string
}) {
  return (
    <text x={x} y={y} fill={fill} fontSize="7" fontFamily="JetBrains Mono, monospace" textAnchor={anchor}>
      {children}
    </text>
  )
}

function SatRoute() {
  const nodes: [number, number][] = [
    [78, 96], [118, 66], [168, 54], [220, 64], [262, 92],
    [104, 124], [152, 104], [202, 112], [246, 130],
  ]
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [1, 6], [6, 2], [2, 7], [7, 3], [3, 8], [4, 8], [5, 1],
  ]
  const route = 'M40 160 L104 124 L152 104 L168 54 L220 64 L246 130 L282 160'
  return (
    <Frame label="Satellites linked by changing contacts, with the learned route highlighted">
      <circle cx="160" cy="420" r="262" fill="#1d1d1d" stroke={LINE} />
      <g style={anim('orbit', 60, 0, { transformOrigin: '160px 420px', transformBox: 'view-box', animationTimingFunction: 'linear' })}>
        <circle cx="160" cy="420" r="330" fill="none" stroke={LINE} strokeDasharray="2 6" />
      </g>
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke={SOFT}
          strokeWidth="0.8"
          style={anim('fade-cycle', [3, 4, 6, 6][i % 4], (i * 0.37) % 2)}
        />
      ))}
      <path d={route} fill="none" stroke={RED} strokeWidth="2" strokeLinejoin="round" strokeDasharray="400" style={{ ...anim('draw', 6), ['--len' as string]: 400 }} />
      {nodes.map(([x, y], i) => (
        <rect key={i} x={x - 3} y={y - 3} width="6" height="6" fill="#f4f4f2" transform={`rotate(45 ${x} ${y})`} />
      ))}
      <circle r="3.2" fill={RED} style={{ offsetPath: `path('${route}')`, animation: 'travel 6s infinite linear' }} />
      <rect x="34" y="156" width="12" height="8" fill={SOFT} />
      <rect x="276" y="156" width="12" height="8" fill={SOFT} />
      <Label x={40} y={176} anchor="middle">GS 1</Label>
      <Label x={282} y={176} anchor="middle">GS 2</Label>
      <Label x={14} y={20}>GraphSAGE + beam search</Label>
      <Label x={306} y={20} anchor="end" fill={RED}>99% route success</Label>
    </Frame>
  )
}

function Twin() {
  return (
    <Frame label="A dashcam frame being cleared of fog and labelled with detections">
      <rect width="320" height="200" fill="#1b1d1f" />
      <rect y="0" width="320" height="92" fill="#222629" />
      <path d="M0 200 L138 96 L182 96 L320 200 Z" fill="#2a2a2a" />
      <path d="M160 100 L160 112 M160 124 L160 142 M160 158 L160 188" stroke={SOFT} strokeWidth="2" />
      <path d="M0 200 L138 96 M320 200 L182 96" stroke={LINE} />
      <rect x="182" y="104" width="34" height="22" rx="3" fill="#3a3f44" />
      <rect x="96" y="112" width="44" height="30" rx="3" fill="#41464b" />
      <rect x="236" y="70" width="10" height="56" fill="#3a3f44" />
      <g style={anim('appear', 6, 0.2)}>
        <rect x="92" y="108" width="52" height="38" fill="none" stroke={RED} strokeWidth="1.4" />
        <Label x={92} y={104} fill={RED}>car 0.94</Label>
      </g>
      <g style={anim('appear', 6, 0.6)}>
        <rect x="178" y="100" width="42" height="30" fill="none" stroke={RED} strokeWidth="1.4" />
        <Label x={178} y={96} fill={RED}>car 0.91</Label>
      </g>
      <g style={anim('appear', 6, 1)}>
        <rect x="232" y="66" width="18" height="64" fill="none" stroke={SOFT} strokeWidth="1" />
      </g>
      {/* Fog that the repair sweep clears from left to right */}
      <g style={{ animation: 'sweep 6s infinite cubic-bezier(.6,0,.3,1)' }}>
        <rect x="0" y="0" width="420" height="200" fill="#c9ccce" opacity="0.55" />
        <line x1="0" y1="0" x2="0" y2="200" stroke={RED} strokeWidth="1.5" />
      </g>
      <Label x={14} y={190}>frame 0412</Label>
      <Label x={306} y={190} anchor="end">fog detected, view rebuilt</Label>
    </Frame>
  )
}

function Cells() {
  const cells = Array.from({ length: 15 }, (_, i) => ({ x: 26 + (i % 5) * 34, y: 40 + Math.floor(i / 5) * 46 }))
  const flagged = [2, 6, 9, 13]
  const bars = [
    { label: 'Benign', v: 0.06 },
    { label: 'Early', v: 0.03 },
    { label: 'Pre', v: 0.89 },
    { label: 'Pro', v: 0.02 },
  ]
  return (
    <Frame label="Blood cells scanned by the classifier with class probabilities">
      {cells.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r="13" fill="#2b2626" stroke={LINE} />
          <circle cx={c.x + (i % 3) - 1} cy={c.y - (i % 2)} r={6 + (i % 3)} fill="#5a4a5c" />
          {flagged.includes(i) && (
            <circle
              cx={c.x}
              cy={c.y}
              r="17"
              fill="none"
              stroke={RED}
              strokeWidth="1.4"
              style={anim('appear', 6, flagged.indexOf(i) * 0.5)}
            />
          )}
        </g>
      ))}
      <rect x="6" y="20" width="2" height="160" fill={RED} opacity="0.8" style={{ animation: 'sweep 6s infinite linear', ['--from' as string]: '0px', ['--to' as string]: '184px' }} />
      <line x1="196" y1="18" x2="196" y2="182" stroke={LINE} />
      <Label x={212} y={34}>EfficientNetV2</Label>
      {bars.map((b, i) => (
        <g key={b.label}>
          <Label x={212} y={60 + i * 26}>{b.label}</Label>
          <rect x="248" y={53 + i * 26} width="58" height="8" fill="#262626" />
          <rect
            x="248"
            y={53 + i * 26}
            width={58 * b.v + 1}
            height="8"
            fill={b.v > 0.5 ? RED : SOFT}
            style={anim('grow-x', 6, i * 0.15, { transformOrigin: 'left' })}
          />
        </g>
      ))}
      <Label x={212} y={176} fill={RED}>98.93% accuracy</Label>
    </Frame>
  )
}

function ExclusionMap() {
  const dots: { x: number; y: number; hot: number }[] = []
  const centers = [
    [92, 70],
    [196, 120],
    [248, 64],
  ]
  for (let r = 0; r < 14; r++) {
    for (let c = 0; c < 26; c++) {
      const x = 22 + c * 11
      const y = 26 + r * 11
      const heat = Math.max(...centers.map(([cx, cy]) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 700)))
      dots.push({ x, y, hot: heat })
    }
  }
  const route = 'M92 70 C 140 60, 160 140, 196 120 S 230 50, 248 64'
  return (
    <Frame label="Districts as dots, with exclusion clusters and an enrollment route">
      {dots.map((d, i) =>
        d.hot > 0.45 ? (
          <circle key={i} cx={d.x} cy={d.y} r="2.6" fill={RED} style={anim('fade-cycle', 3, (i % 7) * 0.3)} />
        ) : (
          <circle key={i} cx={d.x} cy={d.y} r={1.2 + d.hot * 2} fill="rgba(255,255,255,0.28)" />
        ),
      )}
      <path d={route} fill="none" stroke="#f4f4f2" strokeWidth="1.2" strokeDasharray="3 3" />
      <rect x="-4" y="-3" width="8" height="6" rx="1.5" fill="#f4f4f2" style={{ offsetPath: `path('${route}')`, animation: 'travel 6s infinite linear', offsetRotate: '0deg' }} />
      <Label x={14} y={190}>exclusion score by district</Label>
      <Label x={306} y={190} anchor="end" fill={RED}>3 priority zones</Label>
    </Frame>
  )
}

function Forecast() {
  const hist = 'M30 150 L58 146 L86 138 L114 134 L142 120 L170 112 L198 102'
  const fut = 'M198 102 L226 90 L254 80 L282 66 L298 60'
  return (
    <Frame label="Household consumption with a forecast band out to 2030">
      {[50, 80, 110, 140].map((y) => (
        <line key={y} x1="30" y1={y} x2="298" y2={y} stroke={LINE} strokeDasharray="1 4" />
      ))}
      <line x1="30" y1="160" x2="298" y2="160" stroke={SOFT} />
      <path d="M198 102 L226 84 L254 68 L282 50 L298 42 L298 78 L282 82 L254 92 L226 96 Z" fill={RED} fillOpacity="0.18" style={anim('appear', 6, 0.4)} />
      <path d={hist} fill="none" stroke="#f4f4f2" strokeWidth="1.8" strokeDasharray="260" style={{ ...anim('draw', 6), ['--len' as string]: 260 }} />
      <path d={fut} fill="none" stroke={RED} strokeWidth="1.8" strokeDasharray="4 3" style={anim('appear', 6, 0.6)} />
      <circle cx="298" cy="60" r="3" fill={RED} style={anim('appear', 6, 0.9)} />
      {['2015', '2020', '2025', '2030'].map((y, i) => (
        <Label key={y} x={30 + i * 89.3} y={174} anchor="middle">{y}</Label>
      ))}
      <Label x={30} y={30}>ARIMA and Prophet</Label>
      <Label x={298} y={30} anchor="end" fill={RED}>forecast</Label>
    </Frame>
  )
}

function Sync() {
  const cell = (x: number, y: number, i: number, bad = false) => (
    <rect
      key={`${x}-${i}`}
      x={x + i * 12}
      y={y}
      width="10"
      height="14"
      fill={bad ? RED : '#f4f4f2'}
      style={anim('appear', 6, i * 0.3 + (bad ? 1.6 : 0))}
    />
  )
  return (
    <Frame label="Two servers keeping replay registers in sync, with one drifting apart">
      <circle cx="160" cy="36" r="10" fill="none" stroke={SOFT} />
      <Label x={160} y={58} anchor="middle">client hello</Label>
      <path d="M152 44 L76 104" stroke={LINE} />
      <path d="M168 44 L244 104" stroke={LINE} />
      <circle r="2.6" fill="#f4f4f2" style={{ offsetPath: "path('M152 44 L76 104')", animation: 'travel 2s infinite linear' }} />
      <circle r="2.6" fill="#f4f4f2" style={{ offsetPath: "path('M168 44 L244 104')", animation: 'travel 2s 1s infinite linear' }} />
      <rect x="22" y="106" width="116" height="62" rx="4" fill="#1f1f1f" stroke={LINE} />
      <rect x="182" y="106" width="116" height="62" rx="4" fill="#1f1f1f" stroke={LINE} />
      <Label x={30} y={120}>server A</Label>
      <Label x={190} y={120}>server B</Label>
      <rect x="30" y="134" width="94" height="14" fill="#2a2a2a" />
      <rect x="190" y="134" width="94" height="14" fill="#2a2a2a" />
      {Array.from({ length: 8 }, (_, i) => cell(30, 134, i))}
      {Array.from({ length: 8 }, (_, i) => cell(190, 134, i, i === 5 || i === 6))}
      <Label x={30} y={160}>strike register</Label>
      <Label x={290} y={160} anchor="end" fill={RED}>out of sync</Label>
    </Frame>
  )
}

function Search() {
  const rows = [0.94, 0.81, 0.66]
  return (
    <Frame label="A plain language question returning matching welfare schemes">
      <rect x="24" y="24" width="272" height="28" rx="14" fill="#232323" stroke={LINE} />
      <circle cx="42" cy="38" r="4.5" fill="none" stroke={SOFT} />
      <g>
        <text x="56" y="41" fill="#f4f4f2" fontSize="8" fontFamily="Schibsted Grotesk, sans-serif">
          help for my daughter's college fees
        </text>
        <rect x="54" y="30" width="230" height="16" fill="#232323" style={{ animation: 'type-off 6s infinite steps(28)', transformBox: 'fill-box', transformOrigin: 'right' }} />
      </g>
      {rows.map((v, i) => (
        <g key={i} style={anim('appear', 6, 1.4 + i * 0.35)}>
          <rect x="24" y={66 + i * 40} width="272" height="32" rx="6" fill="#1f1f1f" stroke={LINE} />
          <rect x="36" y={74 + i * 40} width={120 - i * 18} height="6" rx="3" fill="#f4f4f2" opacity="0.8" />
          <rect x="36" y={86 + i * 40} width={170 - i * 30} height="4" rx="2" fill={SOFT} opacity="0.6" />
          <rect x="232" y={75 + i * 40} width="52" height="14" rx="7" fill={i === 0 ? RED : '#2c2c2c'} />
          <Label x={258} y={84 + i * 40} anchor="middle" fill="#f4f4f2">
            {Math.round(v * 100)}% fit
          </Label>
        </g>
      ))}
    </Frame>
  )
}

const VIZ: Record<VizName, () => ReactNode> = {
  satroute: SatRoute,
  twin: Twin,
  cells: Cells,
  map: ExclusionMap,
  forecast: Forecast,
  sync: Sync,
  search: Search,
}

export function ProjectViz({ name }: { name: VizName }) {
  const Viz = VIZ[name]
  return <Viz />
}
