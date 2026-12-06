import { useId } from 'react'
import { MARK_BODY, MARK_TIP, WORD_OFFSET, WORD_PATH, WORD_W, WORK_PATH, toPath } from './logoPaths'
import { SantaHat } from '../components/Natal'
import { NATAL } from '../natal'

export const MARK_BODY_D = toPath(MARK_BODY)
export const MARK_TIP_D = toPath(MARK_TIP)
export const MARK_D = MARK_BODY_D + MARK_TIP_D
/** The hollow inside the star (body contour points 8–15). */
export const MARK_HOLE_D = toPath(MARK_BODY.slice(8, 16))

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 234 254" overflow="visible" aria-hidden="true" focusable="false">
      <path d={MARK_D} fill="currentColor" />
      <SantaHat />
    </svg>
  )
}

/** The Christmas colours for "WORK": red, gold and green, one id per rendered logo. */
function WorkGradient({ id }: { id: string }) {
  if (!NATAL) return null
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#e5383b" />
      <stop offset="0.5" stopColor="#f4c95d" />
      <stop offset="1" stopColor="#2a9d5c" />
    </linearGradient>
  )
}

export function Wordmark({ className }: { className?: string }) {
  const id = `work-${useId().replace(/:/g, '')}`
  return (
    <svg className={className} viewBox={`0 8 ${WORD_W} 122`} aria-hidden="true" focusable="false">
      <defs>
        <WorkGradient id={id} />
      </defs>
      <path d={WORD_PATH} fill="currentColor" fillRule="evenodd" />
      <path d={WORK_PATH} fill={NATAL ? `url(#${id})` : 'currentColor'} fillRule="evenodd" />
    </svg>
  )
}

export function Lockup({ className }: { className?: string }) {
  const id = `work-${useId().replace(/:/g, '')}`
  return (
    <svg className={className} viewBox={`0 0 ${WORD_OFFSET[0] + WORD_W} 254`} overflow="visible" role="img" aria-label="Prospect Work">
      <path d={MARK_D} fill="currentColor" />
      <SantaHat />
      <defs>
        <WorkGradient id={id} />
      </defs>
      <g transform={`translate(${WORD_OFFSET[0]} ${WORD_OFFSET[1]})`}>
        <path d={WORD_PATH} fill="currentColor" fillRule="evenodd" />
        <path d={WORK_PATH} fill={NATAL ? `url(#${id})` : 'currentColor'} fillRule="evenodd" />
      </g>
    </svg>
  )
}
