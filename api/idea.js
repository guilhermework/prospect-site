// POST /api/idea  { idea, name, phone, site }  ->  WhatsApp message to the studio's number.
//
// Needs one of these provider setups in the Vercel project's environment variables:
//
//   Meta WhatsApp Cloud API (official; recommended)
//     WHATSAPP_TOKEN, WHATSAPP_PHONE_ID            required
//     WHATSAPP_TO                                  optional, digits only; defaults to site.config.json
//     WHATSAPP_TEMPLATE, WHATSAPP_TEMPLATE_LANG    optional: an approved template whose body is one
//                                                  variable ({{1}}). Without it the message is plain
//                                                  text, which WhatsApp only delivers inside 24 h of
//                                                  the recipient last writing to the business number.
//
//   CallMeBot (free, unofficial; fine for a message to your own phone)
//     CALLMEBOT_APIKEY, CALLMEBOT_PHONE            both required
//
// Without either, the endpoint answers 503 and the page falls back to opening WhatsApp.
import site from '../site.config.json' with { type: 'json' }

const env = process.env
const hits = new Map() // ip -> timestamps; best effort, one serverless instance at a time

const clean = (v, max) => String(v ?? '').trim().slice(0, max)
const reply = (res, status, body) => res.status(status).json(body)

function tooMany(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 500) hits.clear()
  return recent.length > 5
}

async function viaCloudApi(text) {
  const to = env.WHATSAPP_TO || site.whatsapp
  const body = env.WHATSAPP_TEMPLATE
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: env.WHATSAPP_TEMPLATE,
          language: { code: env.WHATSAPP_TEMPLATE_LANG || 'pt_BR' },
          // template variables cannot hold line breaks
          components: [{ type: 'body', parameters: [{ type: 'text', text: text.replace(/\s*\n+\s*/g, ' | ') }] }],
        },
      }
    : { messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }
  const r = await fetch(`https://graph.facebook.com/v21.0/${env.WHATSAPP_PHONE_ID}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(`cloud api ${r.status}: ${(await r.text()).slice(0, 300)}`)
}

async function viaCallMeBot(text) {
  const q = new URLSearchParams({ phone: env.CALLMEBOT_PHONE, text, apikey: env.CALLMEBOT_APIKEY })
  const r = await fetch(`https://api.callmebot.com/whatsapp.php?${q}`)
  if (!r.ok) throw new Error(`callmebot ${r.status}: ${(await r.text()).slice(0, 300)}`)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: 'method' })

  const configured = env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID ? viaCloudApi : env.CALLMEBOT_APIKEY && env.CALLMEBOT_PHONE ? viaCallMeBot : null
  if (!configured) return reply(res, 503, { error: 'not_configured' })

  // browsers always send Origin on a cross-site POST: refuse other sites' forms
  const origin = req.headers.origin
  if (origin && req.headers.host && new URL(origin).host !== req.headers.host) return reply(res, 403, { error: 'origin' })

  let b = req.body
  if (typeof b === 'string') {
    try {
      b = JSON.parse(b)
    } catch {
      b = null
    }
  }
  if (!b || typeof b !== 'object') return reply(res, 400, { error: 'body' })

  // the hidden "site" field is for bots; pretend it worked
  if (clean(b.site, 50)) return reply(res, 200, { ok: true })

  const idea = clean(b.idea, 1500)
  const name = clean(b.name, 80).replace(/\s+/g, ' ')
  const phone = clean(b.phone, 30).replace(/[^\d+]/g, '')
  const digits = phone.replace(/\D/g, '')
  if (idea.length < 10 || name.length < 2 || digits.length < 10 || digits.length > 15) return reply(res, 400, { error: 'fields' })

  const ip = String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || 'unknown'
  if (tooMany(ip)) return reply(res, 429, { error: 'rate' })

  const text = `*Nova ideia pelo site*\n\n${idea}\n\n*${name}*\nhttps://wa.me/${digits}`
  try {
    await configured(text)
    return reply(res, 200, { ok: true })
  } catch (err) {
    console.error('[idea] delivery failed:', err.message)
    return reply(res, 502, { error: 'delivery' })
  }
}
