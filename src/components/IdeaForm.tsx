import { useId, useRef, useState, type FormEvent } from 'react'
import { track } from '../core/track'
import { useI18n, waUrl } from '../i18n'
import { WhatsAppIcon } from './WhatsApp'

type State = 'idle' | 'sending' | 'sent' | 'failed'
type Field = 'idea' | 'name' | 'phone'

/** "61 99999-9999" -> "5561999999999". A number typed with "+" is taken as it is. */
function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, '')
  if (raw.trim().startsWith('+') || digits.length > 11) return digits
  return digits.length >= 10 ? `55${digits}` : digits
}

/**
 * The visitor writes an idea; the server forwards it to the studio's WhatsApp (api/idea.js).
 * If the server can't deliver, the same text opens in WhatsApp so nothing typed is lost.
 */
export function IdeaForm() {
  const { t, lang } = useI18n()
  const uid = useId()
  const [state, setState] = useState<State>('idle')
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const form = useRef<HTMLFormElement>(null)
  const [draft, setDraft] = useState({ idea: '', name: '' })

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'sending') return
    const f = new FormData(e.currentTarget)
    const idea = String(f.get('idea') ?? '').trim()
    const name = String(f.get('name') ?? '').trim()
    const phone = normalizePhone(String(f.get('phone') ?? ''))

    const next: Partial<Record<Field, string>> = {}
    if (idea.length < 10) next.idea = t.idea.errIdea
    if (name.length < 2) next.name = t.idea.errName
    if (phone.length < 10 || phone.length > 15) next.phone = t.idea.errPhone
    setErrors(next)
    const first = (['idea', 'name', 'phone'] as const).find((k) => next[k])
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }

    setDraft({ idea, name })
    setState('sending')
    try {
      const r = await fetch('/api/idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, name, phone, site: String(f.get('site') ?? '') }),
      })
      if (!r.ok) throw new Error(String(r.status))
      track('idea_sent', { lang })
      setState('sent')
    } catch {
      setState('failed')
    }
  }

  if (state === 'sent') {
    return (
      <div className="idea-done" role="status">
        <p>{t.idea.ok}</p>
        <button
          type="button"
          className="text-link"
          onClick={() => {
            setDraft((d) => ({ ...d, idea: '' }))
            setState('idle')
            setErrors({})
          }}
        >
          {t.idea.again}
        </button>
      </div>
    )
  }

  const err = (k: Field) => (errors[k] ? `${uid}-${k}-err` : undefined)
  return (
    <form className="idea-form" ref={form} onSubmit={onSubmit} noValidate>
      <div className={`idea-field idea-field--wide ${errors.idea ? 'has-err' : ''}`}>
        <label htmlFor={`${uid}-idea`}>{t.idea.idea}</label>
        <textarea
          id={`${uid}-idea`}
          name="idea"
          rows={5}
          maxLength={1500}
          placeholder={t.idea.ideaHint}
          autoComplete="off"
          aria-invalid={!!errors.idea}
          aria-describedby={err('idea')}
          defaultValue={draft.idea}
        />
        {errors.idea && (
          <p className="idea-err" id={err('idea')}>
            {errors.idea}
          </p>
        )}
      </div>
      <div className={`idea-field ${errors.name ? 'has-err' : ''}`}>
        <label htmlFor={`${uid}-name`}>{t.idea.name}</label>
        <input id={`${uid}-name`} name="name" type="text" maxLength={80} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={err('name')} defaultValue={draft.name} />
        {errors.name && (
          <p className="idea-err" id={err('name')}>
            {errors.name}
          </p>
        )}
      </div>
      <div className={`idea-field ${errors.phone ? 'has-err' : ''}`}>
        <label htmlFor={`${uid}-phone`}>{t.idea.phone}</label>
        <input
          id={`${uid}-phone`}
          name="phone"
          type="tel"
          inputMode="tel"
          maxLength={30}
          autoComplete="tel"
          placeholder={t.idea.phoneHint}
          aria-invalid={!!errors.phone}
          aria-describedby={err('phone')}
        />
        {errors.phone && (
          <p className="idea-err" id={err('phone')}>
            {errors.phone}
          </p>
        )}
      </div>
      {/* bots fill every field; people never see this one */}
      <div className="idea-trap" aria-hidden="true">
        <input name="site" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="idea-actions">
        <button className="btn btn--solid btn--big" type="submit" disabled={state === 'sending'}>
          {state === 'sending' ? t.idea.sending : t.idea.send}
        </button>
        <p className="idea-note">
          {t.idea.note} <a href={lang === 'en' ? '/privacidade#english' : '/privacidade'}>{t.idea.privacy}</a>
        </p>
      </div>
      {state === 'failed' && (
        <div className="idea-fail" role="alert">
          <p>{t.idea.errSend}</p>
          <a className="btn btn--line" href={waUrl(t.idea.fallbackMessage(draft.idea, draft.name))} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon />
            {t.idea.fallback}
          </a>
        </div>
      )}
    </form>
  )
}
