/**
 * The service pages (servicos/*.html) carry all their text in the HTML, for search engines.
 * This script dresses them like the home: the same 3D universe behind the page, the same
 * menu, footer and cursor, smooth scroll and the same kind of reveals.
 */
import './core/earlyUniverse'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Mark } from './brand/Logo'
import { Cursor } from './components/Cursor'
import { Nav } from './components/Nav'
import { glSupported, universeModule } from './core/earlyUniverse'
import { finePointer, lowPower, MQ, reducedMotion } from './core/env'
import { S, toBox } from './core/sceneState'
import { initScroll } from './core/scroll'
import { LangProvider } from './i18n'
import { initLiquid } from './liquid'
import { Footer } from './sections/Finale'
import type { Universe } from './webgl/Universe'

const root = document.documentElement
root.classList.add('is-subpage', 'has-chrome', 'is-revealed')
// the plain header and footer are for visitors without JavaScript
document.querySelectorAll('.static-chrome').forEach((n) => n.remove())

const navMount = document.getElementById('nav-root')!
const footMount = document.getElementById('foot-root')!

/** Splits a heading into words that rise out of a mask, like the home's titles. */
function splitWords(el: HTMLElement) {
  const words = (el.textContent ?? '').trim().split(/\s+/)
  const esc = (w: string) => w.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  el.setAttribute('aria-label', words.join(' '))
  el.innerHTML = words.map((w) => `<span class="sp-w" aria-hidden="true"><span class="sp-w-in">${esc(w)}</span></span>`).join(' ')
  return el.querySelectorAll('.sp-w-in')
}

/** The 3D scene for a reading page: the tower assembles beside the title, then steps back. */
function sceneMotion() {
  S.logo = 0
  S.explode = 0
  S.assemble = reducedMotion ? 1 : 0
  const layout = () => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    S.heroBox = vw >= 900 ? toBox(vw * 0.54, 90, vw * 0.97, vh - 40) : toBox(vw * 0.08, 96, vw * 0.92, vh - 56)
    // on phones the structure sits behind the title: darken it so the text reads
    S.faint = vw < 900 ? 1 : 0
  }
  layout()
  window.addEventListener('resize', layout)
  if (!reducedMotion) gsap.to(S, { assemble: 1, duration: 2.8, ease: 'power3.out', delay: 0.15 })

  // the first screen of scroll breaks the tower apart, the rest of the page reads over the debris
  const breakUp = ScrollTrigger.create({ start: 0, end: () => window.innerHeight * 1.1, onUpdate: (s) => (S.explode = s.progress * 0.5) })
  const dim = ScrollTrigger.create({
    start: () => window.innerHeight * 0.55,
    end: 'max',
    onToggle: (s) => gsap.to(S, { dim: s.isActive ? 1 : 0, duration: reducedMotion ? 0 : 1.4, ease: 'power2.inOut', overwrite: 'auto' }),
  })
  // the closing call pulls everything into one point, as on the home
  const cta = document.querySelector('.sp-cta')
  const converge = cta
    ? ScrollTrigger.create({
        trigger: cta,
        start: 'top 60%',
        end: 'bottom 20%',
        onToggle: (s) => gsap.to(S, { converge: s.isActive ? 1 : 0, duration: reducedMotion ? 0 : 1.6, ease: 'power2.inOut', overwrite: 'auto' }),
      })
    : null
  return () => {
    window.removeEventListener('resize', layout)
    breakUp.kill()
    dim.kill()
    converge?.kill()
  }
}

/** Reveals on the page's own text, in the same rhythm as the home sections. */
function pageMotion() {
  const mm = gsap.matchMedia()
  mm.add(MQ.immersive, () => {
    const title = document.querySelector<HTMLElement>('.sp-title')
    if (title) gsap.fromTo(splitWords(title), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.06, ease: 'expo.out', delay: 0.2 })
    gsap.from('.sp-hero [data-reveal]', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.55 })

    gsap.utils.toArray<HTMLElement>('main [data-reveal]:not(.sp-hero [data-reveal])').forEach((el) => {
      gsap.from(el, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
    })
    gsap.utils.toArray<HTMLElement>('.sp-sec h2').forEach((h) => {
      gsap.fromTo(h, { '--w': 70 }, { '--w': 100, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } })
    })
    // the photo: a shutter slides away and the image drifts, like the home's service rows
    gsap.utils.toArray<HTMLElement>('.sp-plate').forEach((plate) => {
      gsap.fromTo(plate.querySelector('.svc-shutter'), { scaleY: 1 }, { scaleY: 0, ease: 'none', scrollTrigger: { trigger: plate, start: 'top 90%', end: 'top 35%', scrub: true } })
      gsap.fromTo(plate.querySelector('img'), { yPercent: -6, scale: 1.14 }, { yPercent: 6, scale: 1.14, ease: 'none', scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
    gsap.utils.toArray<HTMLElement>('.sp-links li').forEach((li, i) => {
      gsap.from(li, { y: 30, opacity: 0, duration: 0.7, delay: (i % 2) * 0.08, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 92%' } })
    })
    const fin = document.querySelector<HTMLElement>('.sp-cta .fin-title')
    if (fin) gsap.fromTo(splitWords(fin), { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.05, ease: 'expo.out', scrollTrigger: { trigger: fin, start: 'top 80%' } })
  })
  // the footer line grows as the footer arrives
  const line = ScrollTrigger.create({
    trigger: '.foot',
    start: 'top bottom',
    end: 'top 40%',
    scrub: true,
    onUpdate: (s) => document.querySelector<HTMLElement>('.foot-line')?.style.setProperty('--line', s.progress.toFixed(3)),
  })
  return () => {
    mm.revert()
    line.kill()
  }
}

function Chrome() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = useState(!glSupported)

  useLayoutEffect(() => {
    const c = canvas.current!
    if (!glSupported || !universeModule) return
    let u = null as Universe | null
    let cancelled = false
    universeModule
      .then(async (mod) => {
        if (cancelled) return
        u = new mod.Universe(c, { lowPower, reduced: reducedMotion, pointer: finePointer })
        await u.warmup()
        if (!cancelled) u.start()
      })
      .catch((err) => {
        console.warn('[prospect] WebGL failed, showing the static fallback.', err)
        setFallback(true)
      })
    const onLost = (e: Event) => {
      e.preventDefault()
      u?.stop()
      setFallback(true)
    }
    c.addEventListener('webglcontextlost', onLost)
    return () => {
      cancelled = true
      c.removeEventListener('webglcontextlost', onLost)
      u?.dispose()
    }
  }, [])

  useEffect(() => {
    initScroll()
    const offScene = sceneMotion()
    const offPage = pageMotion()
    const offLiquid = !reducedMotion && glSupported ? initLiquid() : undefined
    // fonts and images change the page height: measure the triggers again once they are in
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    return () => {
      offScene()
      offPage()
      offLiquid?.()
    }
  }, [])

  return (
    <>
      <canvas ref={canvas} className={`gl ${fallback ? 'is-off' : ''}`} aria-hidden="true" />
      {fallback && (
        <div className="gl-fallback" aria-hidden="true">
          <Mark className="gl-fallback-mark" />
        </div>
      )}
      <div className="grain" aria-hidden="true" />
      {createPortal(<Nav />, navMount)}
      {createPortal(<Footer />, footMount)}
      <Cursor />
    </>
  )
}

const mount = document.createElement('div')
document.body.prepend(mount)
createRoot(mount).render(
  <LangProvider>
    <Chrome />
  </LangProvider>,
)
