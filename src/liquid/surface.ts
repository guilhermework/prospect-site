import type { Membrane } from './membrane'

const VERT = /* glsl */ `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = vec2(p.x, 1.0 - p.y);          // top-left origin, like the DOM
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAG = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uField;
uniform sampler2D uColor; // the colour version of the photo (burn reveal)
uniform sampler2D uTrail; // where the cursor has passed: 1 fresh, fading back to 0
uniform vec4 uCover;      // texture uv = element uv * xy + zw  (object-fit)
uniform vec2 uAspect;
uniform vec2 uPointer;
uniform vec2 uBurnAt;     // where the click burn started, element uv
uniform float uBurn;      // click burn front radius, in units of the short side (0 = nothing burnt)
uniform float uTime;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// four octaves: a ragged, fibrous edge, like paper catching fire
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}

/**
 * How burnt the paper is here: above 0.5 the colour shows through, just below it the paper chars.
 * Two sources: the trail the cursor leaves, and the full burn a click starts.
 */
float burnLevel(vec2 uv) {
  vec2 p = uv * uAspect;
  float rag = fbm(p * 5.0 + vec2(0.0, uTime * 0.04)) - 0.5;
  float trail = texture(uTrail, uv).r + rag * 0.45;
  float click = uBurn > 0.0 ? 0.5 + 3.0 * (uBurn - length(p - uBurnAt * uAspect) + rag * 0.16 * smoothstep(0.0, 0.2, uBurn)) : 0.0;
  return max(trail, click);
}

void main() {
  vec4 field = texture(uField, vUv);
  vec2 drag = field.rg;
  float swell = field.b;

  // nothing moves at the very border, so edges never tear or smear
  vec2 e = smoothstep(vec2(0.0), vec2(0.09), vUv) * smoothstep(vec2(0.0), vec2(0.09), 1.0 - vUv);
  float edge = e.x * e.y;

  // slow organic current, only where the surface is disturbed
  float energy = clamp(length(drag) * 20.0 + swell * 0.55, 0.0, 1.0);
  vec2 q = vUv * uAspect * 3.1;
  vec2 current = vec2(noise(q + vec2(uTime * 0.28, 0.0)), noise(q + vec2(7.3, -uTime * 0.23))) - 0.5;

  vec2 offset = drag;
  offset += current * 0.010 * energy;
  offset += (vUv - uPointer) * swell * 0.075;     // gentle lens: depth under the cursor
  // heat shimmer: the paper just ahead of the front wavers by a pixel or two
  float level = burnLevel(vUv);
  float heat = exp(-pow((level - 0.42) / 0.08, 2.0));
  offset += (vec2(noise(vUv * 60.0 + uTime * 3.0), noise(vUv * 60.0 - uTime * 3.0)) - 0.5) * 0.006 * heat;

  vec2 uv = clamp(vUv - offset * edge, 0.0, 1.0);
  vec2 tuv = uv * uCover.xy + uCover.zw;
  vec4 color = texture(uImage, tuv);

  // burn reveal: the original colours where burnt through, a thin charred rim around them.
  // No glow: the photo keeps its own colours.
  if (level > 0.25) {
    float burnt = smoothstep(0.48, 0.52, level);
    color = mix(color, texture(uColor, tuv), burnt);
    float char = smoothstep(0.3, 0.48, level) * (1.0 - burnt);
    color.rgb *= 1.0 - 0.75 * char;
  }

  // soft relief lighting from the slope of the swell and of the drag
  vec2 texel = 1.5 / vec2(textureSize(uField, 0));
  vec3 l = texture(uField, vUv - vec2(texel.x, 0.0)).rgb;
  vec3 r = texture(uField, vUv + vec2(texel.x, 0.0)).rgb;
  vec3 t = texture(uField, vUv - vec2(0.0, texel.y)).rgb;
  vec3 b = texture(uField, vUv + vec2(0.0, texel.y)).rgb;
  float slope = (l.b - r.b) + (t.b - b.b);
  float fold = (l.r - r.r) + (t.g - b.g);
  float light = clamp(slope * 0.4 + fold * 1.6, -0.09, 0.11);
  color.rgb *= 1.0 + light * edge;
  color.rgb += swell * 0.010 * color.a;

  outColor = color;   // premultiplied
}`

/** Colour versions of the photos (data-color), loaded once per page on first hover. */
const colours = new Map<string, Promise<HTMLImageElement>>()
const loadColour = (url: string) => {
  let p = colours.get(url)
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = url
    })
    colours.set(url, p)
  }
  return p
}

/** Seconds for a click's burn to cover the whole photo, and to close again after the cursor leaves. */
const BURN_IN = 1.1
const BURN_OUT = 0.6
/** The cursor's trail: brush radius (short side units), and seconds for a spot to fade back to grey. */
const TRAIL_RADIUS = 0.2
const TRAIL_FADE = 2.2
const TRAIL_LONG_SIDE = 96

/** Computed styles that must match between the image and the canvas covering it. */
const MIRRORED = ['transform', 'transformOrigin', 'opacity', 'filter', 'maskImage', 'webkitMaskImage', 'borderRadius', 'clipPath', 'zIndex'] as const

/** One WebGL canvas that can be laid exactly over any image. */
export class Surface {
  readonly canvas = document.createElement('canvas')
  img: HTMLImageElement | null = null
  membrane: Membrane | null = null
  presence = 0
  usedAt = 0
  lost = false
  /** click burn progress, 0 (grey) to 1 (the whole photo in colour) */
  burn = 0
  /** a click lit the photo: it burns open while the cursor stays */
  private lit = false
  private burnAt = { x: 0.5, y: 0.5 }
  /** the trail the cursor leaves, one value per cell, and its strongest cell */
  private trail = new Float32Array(1)
  private trailCols = 1
  private trailRows = 1
  private trailPeak = 0
  private trailLast: { x: number; y: number } | null = null
  private trailTex: WebGLTexture
  private colourReady = false
  private colourTex: WebGLTexture
  private gl: WebGL2RenderingContext
  private uniforms: Record<string, WebGLUniformLocation | null> = {}
  private imageTex: WebGLTexture
  private fieldTex: WebGLTexture
  private styleCache: Record<string, string> = {}
  /** the image's own opacity, and its inline value to restore when we step away */
  private look = '1'
  private inlineOpacity = ''

  constructor() {
    const gl = this.canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false })
    if (!gl) throw new Error('WebGL2 unavailable')
    this.gl = gl
    this.canvas.className = 'liquid'
    this.canvas.setAttribute('aria-hidden', 'true')
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      this.lost = true
      this.release()
    })

    const program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'shader error')
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link error')
    gl.useProgram(program)
    for (const name of ['uImage', 'uField', 'uColor', 'uTrail', 'uCover', 'uAspect', 'uPointer', 'uBurnAt', 'uBurn', 'uTime'])
      this.uniforms[name] = gl.getUniformLocation(program, name)
    gl.uniform1i(this.uniforms.uImage, 0)
    gl.uniform1i(this.uniforms.uField, 1)
    gl.uniform1i(this.uniforms.uColor, 2)
    gl.uniform1i(this.uniforms.uTrail, 3)

    const texture = (unit: number) => {
      const tex = gl.createTexture()!
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      return tex
    }
    this.imageTex = texture(0)
    this.fieldTex = texture(1)
    this.colourTex = texture(2)
    this.trailTex = texture(3)
  }

  /** The texture source for `img` at the size it is shown (never above 2048), to save memory and avoid shimmer. */
  private sized(img: HTMLImageElement, shownOn: HTMLImageElement): TexImageSource {
    const rect = shownOn.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const natural = { w: img.naturalWidth, h: img.naturalHeight }
    const wanted = Math.min(2048, Math.max(256, Math.ceil(Math.max(rect.width, rect.height) * dpr * 1.25)))
    const down = Math.min(1, wanted / Math.max(natural.w, natural.h))
    if (down >= 0.8 && !img.src.endsWith('.svg')) return img
    const c = document.createElement('canvas')
    c.width = Math.round(natural.w * (img.src.endsWith('.svg') ? Math.max(down, 1) : down))
    c.height = Math.round(natural.h * (img.src.endsWith('.svg') ? Math.max(down, 1) : down))
    const ctx = c.getContext('2d')!
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, c.width, c.height)
    return c
  }

  private upload(unit: number, tex: WebGLTexture, source: TexImageSource) {
    const gl = this.gl
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
  }

  /** A click on the photo: burn it open to full colour from (u, v). */
  ignite(u: number, v: number) {
    if (!this.img?.dataset.color) return
    if (this.burn === 0) this.burnAt = { x: u, y: v }
    this.lit = true
  }

  /**
   * One fixed step (1/60 s) of the burn. The cursor burns a small trail that fades back to grey;
   * a click burns the whole photo, which closes again once the cursor leaves.
   * Returns true while anything is still burnt.
   */
  burnStep(presence: number) {
    if (presence === 0) this.lit = false
    const opening = this.lit && this.colourReady
    this.burn = Math.min(1, Math.max(0, this.burn + (opening ? 1 / (60 * BURN_IN) : -1 / (60 * BURN_OUT))))

    const t = this.trail
    if (this.trailPeak > 0) {
      const fade = 1 / (60 * TRAIL_FADE)
      let peak = 0
      for (let i = 0; i < t.length; i++) {
        const v = t[i] > fade ? t[i] - fade : 0
        t[i] = v
        if (v > peak) peak = v
      }
      this.trailPeak = peak
    }
    const m = this.membrane
    if (presence > 0 && this.colourReady && m) {
      this.stamp(this.trailLast ?? { x: m.x, y: m.y }, { x: m.x, y: m.y })
      this.trailLast = { x: m.x, y: m.y }
    } else this.trailLast = null
    return this.burn > 0 || this.trailPeak > 0
  }

  /** Burn the trail along the segment a-b (element uv), so a fast stroke leaves no gaps. */
  private stamp(a: { x: number; y: number }, b: { x: number; y: number }) {
    const { trail, trailCols: cols, trailRows: rows } = this
    const ax = Math.max(cols / rows, 1)
    const ay = Math.max(rows / cols, 1)
    const r = TRAIL_RADIUS
    const x0 = Math.max(0, Math.floor((Math.min(a.x, b.x) - r / ax) * cols))
    const x1 = Math.min(cols - 1, Math.ceil((Math.max(a.x, b.x) + r / ax) * cols))
    const y0 = Math.max(0, Math.floor((Math.min(a.y, b.y) - r / ay) * rows))
    const y1 = Math.min(rows - 1, Math.ceil((Math.max(a.y, b.y) + r / ay) * rows))
    const dx = (b.x - a.x) * ax
    const dy = (b.y - a.y) * ay
    const len2 = dx * dx + dy * dy
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = ((x + 0.5) / cols - a.x) * ax
        const py = ((y + 0.5) / rows - a.y) * ay
        const k = len2 > 0 ? Math.min(1, Math.max(0, (px * dx + py * dy) / len2)) : 0
        const d = Math.hypot(px - dx * k, py - dy * k) / r
        if (d >= 1) continue
        const v = d < 0.45 ? 1 : 1 - (d - 0.45) / 0.55
        const i = y * cols + x
        if (v > trail[i]) trail[i] = v
        if (v > this.trailPeak) this.trailPeak = v
      }
  }

  /** Lay the canvas over `img`. It stays hidden until the first frame is drawn. */
  attach(img: HTMLImageElement, membrane: Membrane) {
    this.release()
    this.img = img
    this.membrane = membrane
    this.styleCache = {}
    this.look = getComputedStyle(img).opacity
    this.inlineOpacity = img.style.opacity
    this.burn = 0
    this.lit = false
    this.colourReady = false
    const aspect = img.offsetWidth / img.offsetHeight
    this.trailCols = aspect >= 1 ? TRAIL_LONG_SIDE : Math.max(8, Math.round(TRAIL_LONG_SIDE * aspect))
    this.trailRows = aspect >= 1 ? Math.max(8, Math.round(TRAIL_LONG_SIDE / aspect)) : TRAIL_LONG_SIDE
    this.trail = new Float32Array(this.trailCols * this.trailRows)
    this.trailPeak = 0
    this.trailLast = null

    this.upload(0, this.imageTex, this.sized(img, img))
    // the colour version arrives later; until then the photo only ripples, it does not burn
    const colour = img.dataset.color
    if (colour)
      loadColour(colour).then(
        (c) => {
          if (this.img !== img || this.lost) return
          this.upload(2, this.colourTex, this.sized(c, img))
          this.colourReady = true
        },
        () => undefined, // no colour file: the plain liquid hover stays
      )

    this.canvas.style.visibility = 'hidden'
    img.after(this.canvas)
  }

  release() {
    if (this.img) this.img.style.opacity = this.inlineOpacity // the original comes back
    this.canvas.remove()
    this.img = null
    this.membrane = null
    this.presence = 0
    this.burn = 0
    this.lit = false
    this.trailPeak = 0
    this.trailLast = null
    this.colourReady = false
  }

  /** Copy geometry and look from the image (which may be moving or restyled). */
  private mirror(img: HTMLImageElement) {
    const cs = getComputedStyle(img)
    const style: Record<string, string> = {
      left: `${img.offsetLeft}px`,
      top: `${img.offsetTop}px`,
      width: `${img.offsetWidth}px`,
      height: `${img.offsetHeight}px`,
    }
    for (const key of MIRRORED) style[key] = (cs as unknown as Record<string, string>)[key] ?? ''
    style.opacity = this.look // not the computed one: the image is hidden while covered
    const target = this.canvas.style as unknown as Record<string, string>
    for (const key in style)
      if (this.styleCache[key] !== style[key]) target[key] = this.styleCache[key] = style[key]
    return cs
  }

  draw(time: number) {
    const { gl, img, membrane } = this
    if (!img || !membrane || this.lost) return
    const cs = this.mirror(img)
    if (cs.visibility === 'hidden') {
      this.release() // its slide or plane left the screen: nothing to cover anymore
      return
    }
    const ew = img.offsetWidth
    const eh = img.offsetHeight
    if (!ew || !eh) return

    // canvas resolution follows the size on screen, not the layout size
    const shown = img.getBoundingClientRect().width || ew
    const scale = Math.min((shown / ew) * Math.min(window.devicePixelRatio || 1, 2), 1600 / Math.max(ew, eh))
    const w = Math.max(2, Math.round(ew * scale))
    const h = Math.max(2, Math.round(eh * scale))
    if (Math.abs(this.canvas.width - w) > 2 || Math.abs(this.canvas.height - h) > 2) {
      this.canvas.width = w
      this.canvas.height = h
    }
    gl.viewport(0, 0, this.canvas.width, this.canvas.height)

    // reproduce object-fit / object-position
    const iw = img.naturalWidth
    const ih = img.naturalHeight
    let dw = ew
    let dh = eh
    if (cs.objectFit === 'cover' || cs.objectFit === 'contain') {
      const k = cs.objectFit === 'cover' ? Math.max(ew / iw, eh / ih) : Math.min(ew / iw, eh / ih)
      dw = iw * k
      dh = ih * k
    }
    const [posX, posY] = cs.objectPosition.split(' ')
    const offset = (value: string | undefined, free: number) => {
      const n = parseFloat(value ?? '')
      if (Number.isNaN(n)) return free / 2
      return value!.endsWith('%') ? (n / 100) * free : n
    }
    gl.uniform4f(this.uniforms.uCover, ew / dw, eh / dh, -offset(posX, ew - dw) / dw, -offset(posY, eh - dh) / dh)
    const short = Math.min(ew, eh)
    gl.uniform2f(this.uniforms.uAspect, ew / short, eh / short)
    gl.uniform2f(this.uniforms.uPointer, membrane.x, membrane.y)
    gl.uniform1f(this.uniforms.uTime, time)
    // the front grows (eased) from where the burn started until it passes the farthest corner
    const reach = Math.hypot(ew / short, eh / short) + 0.25
    const eased = this.burn < 0.5 ? 4 * this.burn ** 3 : 1 - (-2 * this.burn + 2) ** 3 / 2
    gl.uniform1f(this.uniforms.uBurn, eased * reach)
    gl.uniform2f(this.uniforms.uBurnAt, this.burnAt.x, this.burnAt.y)

    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, membrane.cols, membrane.rows, 0, gl.RGBA, gl.FLOAT, membrane.data)
    gl.activeTexture(gl.TEXTURE3)
    gl.bindTexture(gl.TEXTURE_2D, this.trailTex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, this.trailCols, this.trailRows, 0, gl.RED, gl.FLOAT, this.trail)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    // inherit, never force 'visible': that would show through a hidden parent
    this.canvas.style.visibility = ''
    // the canvas now replaces the picture; leaving it visible would show a still copy behind
    // any translucent or masked image. opacity (not visibility) keeps it hoverable.
    if (img.style.opacity !== '0') img.style.opacity = '0'
  }

  destroy() {
    this.release()
    this.gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
