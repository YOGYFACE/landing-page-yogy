// Sauvegarde du quiz de Noël dans le navigateur (Marin, 22/12/2026) : si la lead
// ferme la page ou recharge, elle reprend là où elle en était. La photo n'est
// pas gardée (trop lourde). Tout est effacé une fois le quiz envoyé.

const PREFIX = 'yogy-janv27-quiz-'
const MAX_AGE_MS = 30 * 24 * 3600 * 1000

const store = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function newSessionId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  } catch {
    // contexte non sécurisé : repli ci-dessous
  }
  return `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`
}

/** { sessionId, answers, index, status } ou un départ neuf. */
export function loadQuizProgress(variant, now = Date.now()) {
  const fresh = { sessionId: newSessionId(), answers: {}, index: 0, status: 'quiz' }
  const s = store()
  if (!s) return fresh
  try {
    const saved = JSON.parse(s.getItem(PREFIX + variant) || 'null')
    if (!saved || typeof saved !== 'object' || !saved.sessionId) return fresh
    if (now - (saved.savedAt || 0) > MAX_AGE_MS) return fresh
    return {
      sessionId: String(saved.sessionId),
      answers: saved.answers && typeof saved.answers === 'object' ? saved.answers : {},
      index: Number.isInteger(saved.index) && saved.index >= 0 ? saved.index : 0,
      status: saved.status === 'contact' ? 'contact' : 'quiz',
    }
  } catch {
    return fresh
  }
}

export function saveQuizProgress(variant, { sessionId, answers, index, status }, now = Date.now()) {
  const s = store()
  if (!s) return
  try {
    s.setItem(PREFIX + variant, JSON.stringify({ sessionId, answers, index, status, savedAt: now }))
  } catch {
    // stockage plein ou refusé : le quiz marche quand même
  }
}

export function clearQuizProgress(variant) {
  try {
    store()?.removeItem(PREFIX + variant)
  } catch {
    // rien à faire
  }
}

/** Envoi au serveur, aussi pendant la fermeture de la page (sendBeacon). */
export function sendQuizProgress(payload, { beacon = false } = {}) {
  const body = JSON.stringify(payload)
  try {
    if (beacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      return navigator.sendBeacon('/api/janvier/quiz/progress', new Blob([body], { type: 'text/plain' }))
    }
    fetch('/api/janvier/quiz/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body,
      keepalive: true,
    }).catch(() => {})
  } catch {
    // hors ligne : le navigateur garde les réponses, l'envoi final les écrira
  }
  return true
}
