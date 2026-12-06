/**
 * Christmas decoration: red, green, gold and white. The main elements (buttons, text, the
 * orange accent) keep their own colours. To take the theme away: drop these components
 * and the imports of natal.css.
 */

import { NATAL } from '../natal'

const RED = 'var(--natal-red)'
const GREEN = 'var(--natal-green)'
const GOLD = 'var(--natal-gold)'
const WHITE = '#ffffff'

/** A Santa hat for the 2D star, in the mark's own units (234 x 254). Red hat, white trim and pom. */
export function SantaHat() {
  if (!NATAL) return null
  const outline = { stroke: 'var(--bg)', strokeWidth: 3, paintOrder: 'stroke' } as const
  return (
    <g transform="translate(224 9) rotate(20)" aria-hidden="true">
      <path d="M-20 -4C-14 -26 2 -40 16 -48C12 -32 14 -18 21 -4Z" style={{ fill: RED, ...outline }} />
      <circle cx="17" cy="-50" r="7" style={{ fill: WHITE, ...outline }} />
      <rect x="-25" y="-7" width="50" height="13" rx="6.5" style={{ fill: WHITE, ...outline }} />
    </g>
  )
}

const GROUND = 86
const ORNAMENTS = [RED, GOLD, WHITE, RED, GOLD, GREEN]

/** One pine: three stacked triangles on a short trunk, `h` tall, centred on `cx`. */
function pine(cx: number, h: number) {
  const w = h * 0.62
  const top = GROUND - h
  const tri = (y0: number, y1: number, half: number) => `M${cx} ${y0}L${cx + half} ${y1}L${cx - half} ${y1}Z`
  return (
    tri(top, top + h * 0.5, w * 0.34) +
    tri(top + h * 0.25, top + h * 0.78, w * 0.5) +
    tri(top + h * 0.5, GROUND - h * 0.06, w * 0.5) +
    `M${cx - w * 0.06} ${GROUND - h * 0.06}h${w * 0.12}v${h * 0.06}h${-w * 0.12}Z`
  )
}

/** A row of green pines with coloured baubles. The heights repeat in a fixed pattern, so the row is the same on every render. */
export function Pines({ className }: { className?: string }) {
  if (!NATAL) return null
  const trees = Array.from({ length: 26 }, (_, i) => ({ cx: i * 46 + 23, h: 34 + ((i * 37) % 31) }))
  return (
    <svg className={className} viewBox="0 0 1200 90" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
      <path d={trees.map((t) => pine(t.cx, t.h)).join('')} style={{ fill: GREEN }} />
      {trees.map((t, i) => (
        <circle key={i} cx={t.cx + (i % 2 ? 3 : -2)} cy={GROUND - t.h * 0.5} r="2.8" style={{ fill: ORNAMENTS[i % ORNAMENTS.length] }} />
      ))}
      <rect x="0" y={GROUND} width="1200" height="2" style={{ fill: GOLD }} />
    </svg>
  )
}

/** The wire follows a quadratic curve from (0, 4) to (1200, 4) with its control point at (600, 92). */
function wireY(t: number) {
  return (1 - t) * (1 - t) * 4 + 2 * t * (1 - t) * 92 + t * t * 4
}

const BULBS = [RED, GOLD, GREEN, WHITE]

/** A string of coloured lights hanging from a green wire across the top edge. Each bulb twinkles on its own delay. */
export function BulbGarland({ className }: { className?: string }) {
  if (!NATAL) return null
  const count = 22
  const bulbs = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count
    return { x: t * 1200, y: wireY(t), delay: (i * 0.37) % 2.6, color: BULBS[i % BULBS.length] }
  })
  return (
    <svg className={className} viewBox="0 0 1200 70" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false">
      <path d="M0 4Q600 92 1200 4" fill="none" style={{ stroke: GREEN }} strokeWidth="2" />
      {bulbs.map((b, i) => (
        <g key={i} className="bulb" style={{ animationDelay: `${b.delay}s` }}>
          <rect x={b.x - 2.5} y={b.y + 3} width="5" height="4" style={{ fill: GOLD }} />
          <circle cx={b.x} cy={b.y + 10} r="4.5" style={{ fill: b.color }} />
        </g>
      ))}
    </svg>
  )
}

const DEER = '#a0703c'
const SKIN = '#f2c7a5'

/** One reindeer facing right, centred on its body. `nose` gives it Rudolph's red nose. */
function Reindeer({ x, y, nose = false }: { x: number; y: number; nose?: boolean }) {
  const leg = { stroke: DEER, strokeWidth: 3, strokeLinecap: 'round' } as const
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx="18" ry="8" style={{ fill: DEER }} />
      <path d="M12 -3L20 -14" style={leg} strokeWidth="5" />
      <ellipse cx="24" cy="-16" rx="7" ry="4.5" style={{ fill: DEER }} />
      <path d="M-12 5L-19 17M-6 6L-2 18M8 6L3 18M14 4L21 15" style={leg} />
      <path d="M20 -19l-3 -8m1.5 4l-4 -2M24 -20l2 -8m-1 4l4 -2" fill="none" style={{ stroke: DEER }} strokeWidth="1.6" strokeLinecap="round" />
      {nose && <circle cx="31" cy="-16" r="2.4" style={{ fill: RED }} />}
    </g>
  )
}

/**
 * Santa's sleigh crossing the back of the hero, towing a banner with what the studio delivers.
 * Decorative: hidden from assistive technology, and not shown at all with reduced motion.
 */
export function SantaSleigh({ banner }: { banner: string }) {
  if (!NATAL) return null
  return (
    <div className="santa-sky" aria-hidden="true">
      <div className="santa">
        <span className="santa-banner">{banner}</span>
        <span className="santa-rope" />
        <svg className="santa-sleigh" viewBox="0 0 270 100" focusable="false">
          {/* gift sack, Santa, then the sleigh in front of them */}
          <ellipse cx="30" cy="48" rx="17" ry="15" style={{ fill: GREEN }} />
          <path d="M24 34l6 -6l6 6" fill="none" style={{ stroke: GOLD }} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="64" cy="54" rx="16" ry="15" style={{ fill: RED }} />
          <circle cx="70" cy="34" r="8" style={{ fill: SKIN }} />
          <circle cx="73" cy="41" r="7" style={{ fill: WHITE }} />
          <path d="M62 31Q65 15 83 19L78 30Z" style={{ fill: RED }} />
          <circle cx="84" cy="19" r="3.2" style={{ fill: WHITE }} />
          <rect x="60" y="27" width="19" height="5" rx="2.5" style={{ fill: WHITE }} />
          <path d="M76 52L93 47" style={{ stroke: RED }} strokeWidth="5" strokeLinecap="round" />
          <path d="M8 46H20V62Q20 68 28 68H92Q100 68 103 56H112Q110 80 90 80H28Q8 80 8 60Z" style={{ fill: RED }} />
          <path d="M6 89H98Q110 89 113 77M26 80V89M80 80V89" fill="none" style={{ stroke: GOLD }} strokeWidth="3.5" strokeLinecap="round" />
          {/* reins to the reindeer */}
          <path d="M93 47Q130 56 168 52Q200 48 232 46" fill="none" style={{ stroke: GOLD }} strokeWidth="1.3" />
          <Reindeer x={168} y={58} />
          <Reindeer x={232} y={50} nose />
        </svg>
      </div>
    </div>
  )
}

/** A candy cane: a white J with red stripes. */
export function CandyCane({ className }: { className?: string }) {
  if (!NATAL) return null
  return (
    <svg className={className} viewBox="0 0 60 100" aria-hidden="true" focusable="false">
      <path d="M18 96V40Q18 14 36 14Q52 14 52 30" fill="none" stroke={WHITE} strokeWidth="11" strokeLinecap="round" />
      <path d="M18 96V40Q18 14 36 14Q52 14 52 30" fill="none" style={{ stroke: RED }} strokeWidth="11" strokeDasharray="7 7" />
    </svg>
  )
}
