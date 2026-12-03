export const W = 1080, H = 1920, OR = '#ff5a1f'
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const P = (t, a, b) => clamp((t - a) / (b - a))
export const lerp = (a, b, k) => a + (b - a) * k
export const outE = k => k >= 1 ? 1 : 1 - 2 ** (-10 * k), outC = k => 1 - (1 - k) ** 3, inC = k => k ** 3, inE = k => k <= 0 ? 0 : 2 ** (10 * k - 10)
export const io = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, ioS = k => k * k * (3 - 2 * k), lin = k => k
export const back = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
// piecewise map: [[time, value|[values], easing], ...]
export const key = (t, pts) => {
  const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k)
  if (t <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const k = P(t, pts[i - 1][0], pts[i][0]); return mix(pts[i - 1][1], pts[i][1], (pts[i][2] || ioS)(k)) }
  return pts.at(-1)[1]
}
