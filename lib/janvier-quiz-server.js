// Quiz du tirage (/quizz-de-noel-c, /quizz-de-noel-f) → une ligne dans la table
// Airtable « Launch Xmas 2026-2027 » (créée le 21/12 à la demande de Marin),
// liée à la ligne Inscriptions de la même adresse + tag ActiveCampaign.
// Ligne Inscriptions liée : celle de ?airtableRecordID= si son email correspond,
// sinon la plus récente (dedupe décoché) de cet email, sinon une nouvelle ligne.
// La photo (facultative) part dans le champ pièce jointe via l'API content
// d'Airtable : jamais d'URL publique.

import { maskEmail, opsEvent } from './ops-log.js'
import {
  QUIZ_PROBLEMES,
  QUIZ_VARIANTS,
  answersSummary,
  preoccupationFor,
  sanitizeAnswers,
} from '../src/lib/janvier-quiz.js'

/** Table « Launch Xmas 2026-2027 » et ses champs (ids : survivent aux renommages). */
export const LAUNCH_TABLE_ID = 'tblftMaDiTdctQhMl'
export const QUIZ_FIELDS = {
  email: 'fldoeBen8TWgKRC10', // Email
  prenom: 'fldRPF2Guf8vK2Nl1', // Prénom
  phone: 'fldH673OYKs2zwCqm', // Téléphone
  inscription: 'fldSgqP68sDQhWTTG', // Inscription (lien vers Inscriptions)
  at: 'fldZmE0fTyJv3U2ZE', // Date
  segment: 'fldCaq6l2Nuxa4PF5', // Segment
  source: 'fldRKwYNszn9tmV3x', // Source
  zone: 'fldmtSQ8C3N1F5kDx', // Zone
  probleme: 'fldzUUqaPNaIPXsTb', // Problème
  preoccupation: 'fldUqVR2jatd1pwTq', // Préoccupation
  score: 'fldfcLLvuuKiLaW5E', // Score vrai ou faux
  reponses: 'fldTSOghAU9BeGSOt', // Réponses
  photo: 'fldzORziQBdxDYeMd', // Photo
  json: 'fldzLtOADR9Iq2hOR', // JSON
}

const REC_RE = /^rec[A-Za-z0-9]{14}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHOTO_MAX_BYTES = 4.5 * 1024 * 1024

const esc = (v) => String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")

/** Valide le corps reçu. Renvoie { ok, error } ou les données propres. */
export function parseQuizBody(body = {}) {
  const variant = QUIZ_VARIANTS[body.segment] ? body.segment : 'chaudes'
  const email = String(body.email || '').replace(/ /g, '+').trim().toLowerCase().slice(0, 200)
  if (!EMAIL_RE.test(email)) return { ok: false, error: 'Email invalide' }
  const { answers, missing } = sanitizeAnswers(body.answers || {}, QUIZ_VARIANTS[variant])
  if (missing.length) return { ok: false, error: 'Réponses incomplètes', missing }
  const recordId = REC_RE.test(String(body.airtableRecordID || '')) ? body.airtableRecordID : ''
  let photo = null
  const p = body.photo
  if (p && typeof p.data === 'string' && /^image\/(jpeg|png|webp)$/.test(p.type || '')) {
    const bytes = Math.floor((p.data.length * 3) / 4)
    if (bytes > PHOTO_MAX_BYTES) return { ok: false, error: 'Photo trop lourde' }
    photo = { type: p.type, data: p.data }
  }
  return {
    ok: true,
    variant,
    email,
    prenom: String(body.prenom || '').trim().slice(0, 80),
    phone: String(body.phone || '').replace(/[^\d+]/g, '').slice(0, 20),
    recordId,
    answers,
    photo,
  }
}

/** Champs de la ligne « Launch Xmas 2026-2027 ». */
export function quizAirtableFields({ variant, answers, email, prenom, phone, inscriptionId, now = new Date() }) {
  const steps = QUIZ_VARIANTS[variant]
  const f = QUIZ_FIELDS
  return {
    [f.email]: email,
    ...(prenom ? { [f.prenom]: prenom } : {}),
    ...(phone ? { [f.phone]: phone } : {}),
    ...(inscriptionId ? { [f.inscription]: [inscriptionId] } : {}),
    [f.at]: now.toISOString(),
    [f.segment]: variant,
    [f.source]: 'quiz',
    [f.zone]: answers.zone || '',
    [f.probleme]: answers.probleme || '',
    [f.preoccupation]: preoccupationFor(answers.zone, answers.probleme, QUIZ_PROBLEMES[variant]),
    ...(answers.vf_score != null ? { [f.score]: answers.vf_score } : {}),
    [f.reponses]: answersSummary(answers, steps),
    [f.json]: JSON.stringify(answers),
  }
}

async function at(doFetch, pat, url, init = {}) {
  const res = await doFetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${pat}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(`Airtable ${res.status} ${data?.error?.type || ''}`.trim())
    err.status = res.status
    throw err
  }
  return data
}

/** Id de la ligne Inscriptions à remplir (voir en-tête). */
export async function resolveInscription(q, { fetch: doFetch, pat, baseId, tableId }) {
  const base = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`
  if (q.recordId) {
    try {
      const rec = await at(doFetch, pat, `${base}/${q.recordId}`)
      if (String(rec.fields?.Email || '').trim().toLowerCase() === q.email) return { id: rec.id, created: false }
    } catch {
      // ligne supprimée ou id faux : on cherche par email
    }
  }
  const formula = `AND(LOWER(TRIM({Email}))='${esc(q.email)}',NOT({dedupe}))`
  const found = await at(
    doFetch,
    pat,
    `${base}?maxRecords=1&fields%5B%5D=Email&sort%5B0%5D%5Bfield%5D=Created%20Time&sort%5B0%5D%5Bdirection%5D=desc&filterByFormula=${encodeURIComponent(formula)}`,
  )
  if (found.records?.[0]?.id) return { id: found.records[0].id, created: false }
  const created = await at(doFetch, pat, base, {
    method: 'POST',
    body: JSON.stringify({
      typecast: true,
      fields: {
        Email: q.email,
        'Prénom': q.prenom || '—',
        ...(q.phone ? { Phone: q.phone } : {}),
        formName: 'quiz-janv27',
        Source: 'quiz-janv27',
      },
    }),
  })
  return { id: created.id, created: true }
}

/**
 * Enregistre réponses (+ photo) : nouvelle ligne Launch liée à Inscriptions.
 * Renvoie { recordId, inscriptionId, photo: bool }.
 */
export async function saveQuiz(
  q,
  { fetch: doFetch = globalThis.fetch, pat, baseId, tableId, launchTableId = LAUNCH_TABLE_ID, now } = {},
) {
  if (!pat) throw new Error('Airtable non configuré')
  const { id: inscriptionId } = await resolveInscription(q, { fetch: doFetch, pat, baseId, tableId })
  const fields = quizAirtableFields({ ...q, answers: q.answers, inscriptionId, now })
  const created = await at(doFetch, pat, `https://api.airtable.com/v0/${baseId}/${launchTableId}`, {
    method: 'POST',
    body: JSON.stringify({ typecast: true, fields }),
  })
  const id = created.id

  let photo = false
  if (q.photo) {
    const ext = q.photo.type.split('/')[1].replace('jpeg', 'jpg')
    await at(
      doFetch,
      pat,
      `https://content.airtable.com/v0/${baseId}/${id}/${encodeURIComponent(QUIZ_FIELDS.photo)}/uploadAttachment`,
      {
        method: 'POST',
        body: JSON.stringify({ contentType: q.photo.type, file: q.photo.data, filename: `quiz-janv27-${id}.${ext}` }),
      },
    )
    photo = true
  }
  return { recordId: id, inscriptionId, photo }
}

/** Journal /ops (email masqué). */
export function logQuiz(ok, title, email) {
  opsEvent({ channel: 'formulaire', ok, title: `Quiz janvier · ${title}`, detail: maskEmail(email) })
}

/**
 * Suivi des visites des LP du quiz (Marin, 21/12/2026) : chaque visite avec
 * ?airtableRecordID=rec… ajoute une ligne « JJ/MM/AAAA HH:mm · page » au champ
 * texte long visitedXmasQuizzPage de la fiche Inscriptions.
 */
export const VISIT_FIELD = 'visitedXmasQuizzPage'
export const VISIT_PAGES = ['quizz-de-noel-c', 'quizz-de-noel-f']
const VISIT_MAX_LINES = 100
const VISIT_DEDUPE_MS = 10 * 60 * 1000

export function parseVisitBody(body = {}) {
  const recordId = String(body.recordId || '').trim()
  const page = String(body.page || '').trim()
  if (!/^rec[A-Za-z0-9]{14}$/.test(recordId)) return { ok: false, error: 'recordId' }
  if (!VISIT_PAGES.includes(page)) return { ok: false, error: 'page' }
  return { ok: true, recordId, page }
}

/** « 21/12/2026 18:45 » à l'heure de Paris. */
export function parisStamp(d) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('fr-FR', {
      timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(d).map((x) => [x.type, x.value]),
  )
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`
}

function stampToMs(line) {
  const m = String(line).match(/^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)/)
  if (!m) return NaN
  // Approximation Paris = UTC+1 (hiver, période du launch) : suffit pour l'anti-doublon.
  return Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4] - 1, +m[5])
}

/** Nouveau contenu du champ, ou null si la même page a été vue il y a moins de 10 min. */
export function appendVisit(existing, page, now = new Date()) {
  const lines = String(existing || '').split('\n').map((l) => l.trim()).filter(Boolean)
  const last = lines[lines.length - 1]
  if (last && last.endsWith(`· ${page}`) && now.getTime() - stampToMs(last) < VISIT_DEDUPE_MS) return null
  lines.push(`${parisStamp(now)} · ${page}`)
  return lines.slice(-VISIT_MAX_LINES).join('\n')
}

export async function trackVisit(v, { fetch: doFetch = globalThis.fetch, pat, baseId, tableId, now = new Date() } = {}) {
  if (!pat) throw new Error('AIRTABLE_NOT_CONFIGURED')
  const url = `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}/${v.recordId}`
  // L'API « get record » n'accepte pas fields[] : on lit la fiche entière.
  const rec = await at(doFetch, pat, url)
  const next = appendVisit(rec.fields?.[VISIT_FIELD], v.page, now)
  if (next === null) return { skipped: true }
  await at(doFetch, pat, url, { method: 'PATCH', body: JSON.stringify({ fields: { [VISIT_FIELD]: next } }) })
  return { skipped: false }
}
