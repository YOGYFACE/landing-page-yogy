// Journal court des opt-ins, en mémoire. Perdu au redémarrage.
// Pas d’e-mail en clair : la page /ops ne montre qu’un masque.

const MAX = 200
const events = []
const listeners = new Set()
let seq = 0

/** a***@domaine.tld — assez pour reconnaître un essai, pas pour le copier. */
export function maskEmail(email) {
  const raw = String(email || '').trim().toLowerCase()
  const at = raw.lastIndexOf('@')
  if (at < 1 || at === raw.length - 1) return ''
  return `${raw.slice(0, 1)}***@${raw.slice(at + 1)}`
}

export function opsSnapshot() {
  return events.slice()
}

export function opsSubscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** ok: true, false, ou null (en cours). */
export function opsEvent({ channel, ok, title, detail } = {}) {
  const event = {
    id: ++seq,
    t: Date.now(),
    channel: String(channel || 'autre').slice(0, 32),
    ok: ok == null ? null : Boolean(ok),
    title: String(title || '').slice(0, 80),
    detail: String(detail || '').slice(0, 160),
  }
  events.unshift(event)
  if (events.length > MAX) events.length = MAX
  for (const fn of listeners) {
    try {
      fn(event)
    } catch {
      /* un client SSE mort ne bloque pas les autres */
    }
  }
  return event
}

export function opsReset() {
  events.length = 0
  seq = 0
}
