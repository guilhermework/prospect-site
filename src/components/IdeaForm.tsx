import { useId, useRef, useState } from 'react'
import { track } from '../core/track'
import { site, useI18n, waUrl } from '../i18n'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { WhatsAppIcon } from './WhatsApp'

type Field = 'idea' | 'name'

/**
 * The site sends nothing. Pressing a button opens the visitor's own WhatsApp (or e-mail app)
 * with the idea already written, so the message leaves from their number and they press send.
 * The fields and buttons are coss ui components; the studio look comes from the site classes.
 */
export function IdeaForm() {
  const { t, lang } = useI18n()
  const uid = useId()
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  /** the link that was opened, kept on screen in case the browser blocked the new tab */
  const [opened, setOpened] = useState<string | null>(null)

  function compose(via: 'whatsapp' | 'email') {
    const f = form.current!
    const idea = (f.elements.namedItem('idea') as HTMLTextAreaElement).value.trim()
    const name = (f.elements.namedItem('name') as HTMLInputElement).value.trim()

    const next: Partial<Record<Field, string>> = {}
    if (idea.length < 10) next.idea = t.idea.errIdea
    if (name.length < 2) next.name = t.idea.errName
    setErrors(next)
    const first = (['idea', 'name'] as const).find((k) => next[k])
    if (first) {
      f.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    const message = t.idea.message(idea, name)
    const href =
      via === 'whatsapp'
        ? waUrl(message)
        : `mailto:${site.email}?subject=${encodeURIComponent(t.idea.subject)}&body=${encodeURIComponent(message)}`
    track('idea_open', { via, lang })
    if (via === 'whatsapp') window.open(href, '_blank', 'noopener,noreferrer')
    else window.location.href = href
    setOpened(href)
  }

  const err = (k: Field) => (errors[k] ? `${uid}-${k}-err` : undefined)
  return (
    <form className="idea-form" ref={form} onSubmit={(e) => e.preventDefault()} noValidate>
      <div className={`idea-field idea-field--wide ${errors.idea ? 'has-err' : ''}`}>
        <Label htmlFor={`${uid}-idea`}>{t.idea.idea}</Label>
        <Textarea
          id={`${uid}-idea`}
          name="idea"
          unstyled
          rows={5}
          maxLength={1500}
          placeholder={t.idea.ideaHint}
          autoComplete="off"
          aria-invalid={!!errors.idea}
          aria-describedby={err('idea')}
        />
        {errors.idea && (
          <p className="idea-err" id={err('idea')}>
            {errors.idea}
          </p>
        )}
      </div>
      <div className={`idea-field ${errors.name ? 'has-err' : ''}`}>
        <Label htmlFor={`${uid}-name`}>{t.idea.name}</Label>
        <Input
          id={`${uid}-name`}
          name="name"
          type="text"
          unstyled
          maxLength={80}
          autoComplete="name"
          aria-invalid={!!errors.name}
          aria-describedby={err('name')}
        />
        {errors.name && (
          <p className="idea-err" id={err('name')}>
            {errors.name}
          </p>
        )}
      </div>
      <div className="idea-actions">
        <Button variant="ghost" className="btn btn--solid btn--big" type="button" onClick={() => compose('whatsapp')}>
          <WhatsAppIcon />
          {t.idea.send}
        </Button>
        {site.email && (
          <Button variant="ghost" className="btn btn--line btn--big" type="button" onClick={() => compose('email')}>
            {t.idea.email}
          </Button>
        )}
        <p className="idea-note">
          {t.idea.note} <a href={lang === 'en' ? '/privacidade#english' : '/privacidade'}>{t.idea.privacy}</a>
        </p>
      </div>
      {opened && (
        <p className="idea-status" role="status">
          {t.idea.ok} <a href={opened} target="_blank" rel="noopener noreferrer">{t.idea.open}</a>
        </p>
      )}
    </form>
  )
}
