import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { clamp01, finePointer, MQ, reducedMotion } from '../core/env'
import { S, toBox } from '../core/sceneState'
import { anchor, scrollToY } from '../core/scroll'
import { useI18n } from '../i18n'
import { Wordmark } from '../brand/Logo'
import { SantaSleigh } from '../components/Natal'
import { Roll } from '../components/Roll'
import { WaLink } from '../components/WhatsApp'

/**
 * The first screen is the Prospect Work lockup. The star is not an image: it is the 3D tower with
 * all its plates stacked flat toward the camera (S.logo = 1). Scrolling fades the name, and
 * the star turns over and opens floor by floor into the tower (S.logo → 0), which then starts
 * to break apart (S.explode) on its way into the showcase.
 */
export function Hero() {
  const { t, lang } = useI18n()
  const root = useRef<HTMLElement>(null)

  // entrance + scroll
  useEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      if (!document.documentElement.classList.contains('is-revealed')) {
        // opacity only (never visibility): the buttons stay reachable by keyboard
        gsap.set('.hero-word', { opacity: 0, x: -28 })
        gsap.set(['.hero-copy > *', '.hero-foot > *'], { opacity: 0, y: 18 })
      }
      const mm = gsap.matchMedia()
      mm.add(MQ.immersive, () => {
        // the stage is sticky for the first ~half of the section: the star turns while it holds.
        // Scroll moves the wrappers, the entrance moves their children: the two never fight.
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
          .to('.hero-name', { x: 60, opacity: 0, duration: 0.1, ease: 'power1.in' }, 0)
          .to('.hero-copy', { y: -40, opacity: 0, duration: 0.09, ease: 'power1.in' }, 0)
          .to('.hero-foot', { opacity: 0, duration: 0.05, ease: 'none' }, 0)
          .set({}, {}, 1)
        ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (s) => {
            const p = s.progress
            S.logo = 1 - clamp01((p - 0.03) / 0.32)
            S.explode = clamp01((p - 0.42) / 0.58) * 0.45
          },
        })
      })
      // reduced motion: no sticky stage, the star simply becomes the tower as the page moves on
      mm.add('(prefers-reduced-motion: reduce)', () => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: 'bottom top',
          onUpdate: (s) => {
            S.logo = s.progress > 0.2 ? 0 : 1
            S.explode = s.progress * 0.45
          },
        })
      })
    }, el)

    const reveal = () =>
      ctx.add(() => {
        const d = (s: number) => (reducedMotion ? 0 : s)
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .to('.hero-word', { opacity: 1, x: 0, duration: d(1.4) }, 0.35)
          .to('.hero-copy > *', { opacity: 1, y: 0, duration: d(1), stagger: 0.08 }, 0.7)
          .to('.hero-foot > *', { opacity: 1, y: 0, duration: d(1) }, 1)
      })
    if (document.documentElement.classList.contains('is-revealed')) reveal()
    else window.addEventListener('prospect:reveal', reveal, { once: true })
    return () => {
      window.removeEventListener('prospect:reveal', reveal)
      ctx.revert()
    }
  }, [])

  // tell the 3D scene where the star sits in the lockup, and where the tower may grow after
  useEffect(() => {
    const el = root.current!
    const measure = () => {
      if (window.scrollY > 24) return // mid scroll: keep the last boxes
      const mark = el.querySelector<HTMLElement>('.hero-mark')!.getBoundingClientRect()
      S.logoBox = toBox(mark.left, mark.top, mark.right, mark.bottom)
      const vw = window.innerWidth
      const vh = window.innerHeight
      // once the text has gone, the tower has the middle of the screen to itself
      S.heroBox = vw >= 900 ? toBox(vw * 0.18, 84, vw * 0.82, vh - 28) : toBox(vw * 0.1, 96, vw * 0.9, vh - 56)
      S.faint = 0
    }
    const ro = new ResizeObserver(measure)
    ro.observe(el.querySelector('.hero-lockup')!)
    window.addEventListener('resize', measure)
    // arriving by a deep link, the first measurement happens when the top comes into view
    window.addEventListener('scroll', measure, { passive: true })
    document.fonts.ready.then(measure)
    measure()
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [lang])

  // the buttons fade out as the page scrolls: focusing one brings them back into view
  useEffect(() => {
    const copy = root.current!.querySelector<HTMLElement>('.hero-copy')!
    const onFocus = () => {
      if (window.scrollY > 24) requestAnimationFrame(() => scrollToY(0, 0, true))
    }
    copy.addEventListener('focusin', onFocus)
    return () => copy.removeEventListener('focusin', onFocus)
  }, [])

  // drag to spin the star / tower, with inertia on release. Works with mouse and finger.
  useEffect(() => {
    const el = root.current!
    let down = false
    let lastX = 0
    let vel = 0
    let lastT = 0
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return
      down = true
      lastX = e.clientX
      lastT = performance.now()
      vel = 0
      gsap.killTweensOf(S, 'spin')
      el.classList.add('is-dragging')
    }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const now = performance.now()
      const dx = e.clientX - lastX
      S.spin += dx * 0.0065
      vel = (dx * 0.0065) / Math.max(1, now - lastT)
      lastX = e.clientX
      lastT = now
    }
    const onUp = () => {
      if (!down) return
      down = false
      el.classList.remove('is-dragging')
      if (!reducedMotion) gsap.to(S, { spin: S.spin + vel * 520, duration: 1.8, ease: 'power3.out' })
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  return (
    <section className="hero" id="top" ref={root} tabIndex={-1} aria-labelledby="hero-title" data-cursor={`label:${t.cursor.drag}`}>
      <div className="hero-stage">
        <SantaSleigh banner={t.natal.banner} />
        <div className="hero-lockup" role="img" aria-label="Prospect Work">
          {/* the 3D star is drawn into this slot by the WebGL layer */}
          <span className="hero-mark" />
          <span className="hero-name">
            <Wordmark className="hero-word" />
          </span>
        </div>
        <div className="hero-copy">
          <h1 className="hero-title" id="hero-title" data-cursor="">
            {t.hero.title.join(' ')}
          </h1>
          <p className="hero-sub" data-cursor="">
            {t.hero.sub}
          </p>
          <div className="hero-ctas">
            <WaLink placement="hero" label={t.hero.start} magnetic={0.3} />
            <a className="btn btn--line" {...anchor('work')} data-magnetic="0.3">
              <Roll text={t.hero.explore} />
            </a>
          </div>
        </div>
        <div className="hero-foot" aria-hidden="true">
          <span className="hero-scroll">
            <i />
            {t.hero.scroll}
          </span>
          {finePointer && <span className="hero-hint">{t.hero.hint}</span>}
        </div>
      </div>
    </section>
  )
}
