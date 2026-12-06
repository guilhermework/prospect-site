import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion'
import { Pending } from '../components/Pending'
import { CONTENT } from '../content'
import { useI18n } from '../i18n'

/** Answers drawn only from what the studio already states; the rest waits for real content. */
export function Faq() {
  const { t, lang } = useI18n()
  const timeline = CONTENT.timeline[lang]
  const price = CONTENT.priceRange[lang]
  const items = [...t.faq.items, ...(timeline ? [{ q: t.faq.timeline, a: timeline }] : []), ...(price ? [{ q: t.faq.price, a: price }] : [])]

  return (
    <section className="faq" id="faq" tabIndex={-1} aria-labelledby="faq-title">
      <h2 id="faq-title">{t.faq.title}</h2>
      <div>
        {/* several answers can stay open; opening one moves everything below it, so wait for the panel to finish */}
        <Accordion multiple onValueChange={() => window.setTimeout(() => ScrollTrigger.refresh(), 240)}>
          {items.map((it, i) => (
            <AccordionItem key={it.q} value={String(i)} className="faq-item">
              <AccordionTrigger className="faq-q">{it.q}</AccordionTrigger>
              <AccordionContent className="faq-a">
                <p>{it.a}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        {!timeline && <Pending what={t.pending.timeline} />}
        {!price && <Pending what={t.pending.price} />}
      </div>
    </section>
  )
}
