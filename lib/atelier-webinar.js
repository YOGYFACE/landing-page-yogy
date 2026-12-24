/**
 * Prochain webi Studio à lier sur l’inscription Airtable.
 * Miroir Make : setDay(now; 3) / setDay(now; 10) → Name « YOGYFACE - STUDIO - DD/MM/YYYY ».
 * Les Name en base sont des mardis, sauf le 30/12/2026 (live décalé au mercredi).
 */

import { nextStudioWebinarYmd as nextStudioWebinarYmdFromCalendar } from '../src/lib/studio-calendar.js'

const WEBINARS_TABLE_ID = 'tblgCT7wtDE8gNouE'
/** Conservé pour les imports existants. Mardi = 2. */
const STUDIO_WEEKDAY = 2

function toFr(ymd) {
  const [y, m, d] = ymd.split('-')
  return `${d}/${m}/${y}`
}

/** Mardi de la semaine courante / suivante, sauf le live du 30/12/2026. */
export function nextStudioWebinarYmd(now = new Date()) {
  return nextStudioWebinarYmdFromCalendar(now)
}

export function studioWebinarName(now = new Date()) {
  return `YOGYFACE - STUDIO - ${toFr(nextStudioWebinarYmd(now))}`
}

const escapeFormula = (value) =>
  String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')

/** Cherche le record Webinars. Null si introuvable / erreur (l’inscription continue). */
export async function findStudioWebinarId({
  baseId,
  pat,
  now = new Date(),
  fetchFn = fetch,
} = {}) {
  if (!baseId || !pat) return null
  const name = studioWebinarName(now)
  const formula = `{Name}="${escapeFormula(name)}"`
  const url =
    `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(WEBINARS_TABLE_ID)}` +
    `?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`
  try {
    const r = await fetchFn(url, { headers: { Authorization: `Bearer ${pat}` } })
    if (!r.ok) {
      const err = await r.json().catch(() => ({}))
      console.error('webinar lookup:', r.status, name, err?.error)
      return null
    }
    const data = await r.json().catch(() => ({}))
    const id = data.records?.[0]?.id || null
    if (!id) console.error('webinar lookup: aucun match', name)
    return id
  } catch (e) {
    console.error('webinar lookup:', e.message || e)
    return null
  }
}

export { WEBINARS_TABLE_ID, STUDIO_WEEKDAY }
