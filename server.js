/**
 * Serveur de production : sert le front buildé (dist/) ET expose une route
 * /api/airtable qui détient le token Airtable CÔTÉ SERVEUR.
 *
 * Le token ne quitte jamais le serveur — le navigateur ne le voit jamais.
 *
 * Variables d'environnement requises (SANS préfixe VITE_) :
 *   AIRTABLE_PAT      — Personal Access Token (data.records:write + :read)
 *   AIRTABLE_BASE_ID  — Base ID liste d'attente / contact (commence par "app...")
 *   AIRTABLE_ATELIER_BASE_ID / AIRTABLE_ATELIER_TABLE_ID — tunnel /atelier-gratuit
 *   STRIPE_SECRET_KEY — Checkout Session + upsell (fallback Payment Link si absente)
 *   STRIPE_WEBHOOK_SECRET — signature /api/stripe/webhook (3× : schedule 3 mois)
 *   META_CAPI_TOKEN       — Events Manager → Pixel 604268118937812 (serveur only)
 *   META_PIXEL_ID         — 604268118937812 (défaut)
 *   META_TEST_EVENT_CODE  — vide en prod ; TEST… en QA
 *   DATAFAST_BOT_TOKEN    — optionnel (dfbot_…) si auth Bot traffic activée
 *   REPLAY_SHORT_URL      — short link replay (YouTube ou MP4 Médias, défaut go.yogyface.fr/replay-yt)
 *   ACTIVECAMPAIGN_API_URL / ACTIVECAMPAIGN_API_KEY — opt-in atelier → contact + tag 66
 *   WEBI_APP_URL / INSCRIPTION_WEBHOOK_SECRET — identity cookie + ping /vente
 *   Funnel track : POST /api/funnel/track → PATCH colonnes Inscriptions
 */
import { createHash } from 'crypto'
import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import dotenv from 'dotenv'
import { createExpressAICrawlerMiddleware } from '@datafast/ai-crawl'
import {
  chargeUpsell,
  createCheckoutSession,
  getCheckoutSession,
  handleStripeWebhook,
} from './lib/stripe-server.js'
import { handleCapiEvent } from './lib/meta-capi.js'
import { handleReplayYoutube } from './lib/replay-youtube.js'
import { findStudioWebinarId, studioWebinarName } from './lib/atelier-webinar.js'
import { pushAtelierAc } from './lib/ac-atelier.js'
import { pushJanvierVip } from './lib/ac-janvier.js'
import {
  createProgressStore,
  logQuiz,
  parseProgressBody,
  parseQuizBody,
  parseVisitBody,
  saveQuiz,
  trackVisit,
} from './lib/janvier-quiz-server.js'
import { PRIORITY, airtableLimiter } from './lib/airtable-limiter.js'

import { maskEmail, opsEvent, opsSnapshot, opsSubscribe } from './lib/ops-log.js'
import { opsPageHtml } from './lib/ops-page.js'
import {
  handleCheckEmail,
  validateEmailDomain,
  emailDomainErrorMessage,
} from './lib/email-domain.js'
import { ATTRIBUTION_KEYS } from './src/lib/attribution.js'
import { isValidE164Phone, PHONE_TRUST_MESSAGE } from './src/lib/phone-countries.js'
import { setHidCookie, readHidCookie } from './lib/hid-cookie.js'
import { upsertFunnelTrack } from './lib/funnel-track.js'
import { buildStudioIcs } from './src/lib/studio-calendar.js'

// En local les secrets sont dans .env.local (convention Vite).
// Sur Railway, les variables sont déjà dans process.env : ces appels sont no-op.
dotenv.config({ path: '.env.local' })
dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
// Railway : IP réelle du crawler (X-Forwarded-For), pas l'IP interne.
app.set('trust proxy', 1)

// DataFast Bot traffic — GET/HEAD crawlers only ; next() immédiat.
app.use(
  createExpressAICrawlerMiddleware({
    websiteId: 'dfid_VK30OLHyu2v9ALKIQfjxn',
    publicOrigin: 'https://www.yogyface.fr',
    authToken: process.env.DATAFAST_BOT_TOKEN || undefined,
  }),
)

// Webhook Stripe : body brut pour la signature (AVANT express.json).
app.post('/api/stripe/webhook', express.raw({ type: 'application/json' }), handleStripeWebhook)

// Base Airtable du quiz janvier. Tous les appels passent par la file (4 req/s max).
const JANV_AT = {
  pat: process.env.AIRTABLE_PAT,
  baseId: process.env.AIRTABLE_ATELIER_BASE_ID || 'appSz9eVZWu6PoA2A',
  tableId: process.env.AIRTABLE_ATELIER_TABLE_ID || 'tblgeGEVgkZnDxwfR',
  launchTableId: process.env.AIRTABLE_LAUNCH_TABLE_ID || undefined,
}
const janvFetch = (priority) => airtableLimiter.limitedFetch((...a) => globalThis.fetch(...a), priority)
const janvProgress = createProgressStore({ ...JANV_AT, fetch: janvFetch(PRIORITY.progress) })

// Quiz du tirage (/quizz-de-noel-c|f) : body plus gros pour la photo facultative.
// Déclaré AVANT express.json global (32 kb), sinon 413 avec photo.
app.post('/api/janvier/quiz', express.json({ limit: '7mb' }), async (req, res) => {
  const q = parseQuizBody(req.body || {})
  if (!q.ok) {
    logQuiz(false, q.error, req.body?.email)
    return res.status(400).json({ error: q.error, missing: q.missing })
  }
  // Tag AC (liste VIP + source quiz) en parallèle : le quiz ne bloque pas dessus.
  pushJanvierVip({ email: q.email, prenom: q.prenom, source: 'quiz' }).catch(() => {})
  try {
    const out = await saveQuiz(q, { ...JANV_AT, fetch: janvFetch(PRIORITY.submit), progress: janvProgress })
    logQuiz(true, `${q.variant}${out.photo ? ' + photo' : ''}`, q.email)
    return res.json({ ok: true })
  } catch (e) {
    console.error('quiz janvier:', e.message || e)
    logQuiz(false, e.message || 'Airtable', q.email)
    return res.status(502).json({ error: "Tes réponses n'ont pas pu être enregistrées. Réessaie dans un instant." })
  }
})

// Limite la taille du body pour éviter les abus
app.use(express.json({ limit: '32kb' }))

// Visite d'une LP du quiz depuis un email (?airtableRecordID=rec…) → ligne horodatée
// dans Inscriptions.visitedXmasQuizzPage. Réponse immédiate, écriture en arrière-plan.
app.post('/api/janvier/visit', (req, res) => {
  const v = parseVisitBody(req.body || {})
  res.status(204).end()
  if (!v.ok) return
  trackVisit(v, { ...JANV_AT, fetch: janvFetch(PRIORITY.visit) }).catch((e) =>
    console.error('visite quiz janvier:', v.recordId, e.message || e),
  )
})

// Sauvegarde du quiz au fil de l'eau : réponse immédiate, écriture groupée en
// arrière-plan (createProgressStore). sendBeacon envoie en text/plain.
app.post('/api/janvier/quiz/progress', express.text({ type: 'text/plain', limit: '32kb' }), (req, res) => {
  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      body = {}
    }
  }
  const p = parseProgressBody(body || {})
  res.status(204).end()
  if (p.ok && JANV_AT.pat) janvProgress.push(p)
})

// Empêche l'indexation du domaine technique Railway (évite le contenu dupliqué
// avec yogyface.fr). Dès que le domaine final servira l'app, l'en-tête ne
// s'applique plus et l'indexation redevient normale.
app.use((req, res, next) => {
  const host = req.headers.host || ''
  if (host.endsWith('.up.railway.app')) {
    res.set('X-Robots-Tag', 'noindex, nofollow')
  }
  next()
})

// Pages privées (emails / liste d'attente) : noindex même si un bot ignore la meta.
const NOINDEX_PATHS = [
  '/merci-liste-attente',
  '/merci-achat',
  '/vente',
  '/vente-lecture',
  '/vente-vip',
  '/vente-10x',
  '/vente-6x',
  '/vente-2x',
  '/vente-upsell',
  '/atelier-gratuit',
  '/confirmation-inscription',
  '/video-01',
  '/video-02',
  '/video-03',
  '/video-123',
  '/cadeau1',
  '/cadeau2',
  '/cadeau3',
  '/cadeaux-123',
  '/replay-gratuit',
  '/bonus-live',
  '/confirmation-achat-bienvenue',
  // Launch janvier 2027
  '/quizz-de-noel-c',
  '/quizz-de-noel-f',
  '/vip-janvier',
  '/vip-janvier-froides',
  '/studio-janvier',
  '/studio-janvier-lives',
]
app.use((req, res, next) => {
  if (NOINDEX_PATHS.some((p) => req.path === p || req.path.startsWith(p + '/'))) {
    res.set('X-Robots-Tag', 'noindex, nofollow')
  }
  next()
})

// Canonique = www. L’apex yogyface.fr → www (301). Pas le domaine Railway.
app.use((req, res, next) => {
  const host = (req.headers.host || '').split(':')[0]
  if (host === 'yogyface.fr') {
    return res.redirect(301, `https://www.yogyface.fr${req.originalUrl}`)
  }
  next()
})

// --- Sections en relecture : protection par mot de passe (HTTP Basic Auth) ---
// /articles et /evenements ne sont accessibles qu'avec les identifiants.
// Avantage : bloque AUSSI Google (401 → impossible à crawler/indexer), donc
// ces pages restent totalement invisibles tant qu'on n'a pas validé le contenu.
// Identifiants définis via variables d'environnement Railway (REVIEW_USER /
// REVIEW_PASSWORD). Les valeurs par défaut ne servent que de secours.
const REVIEW_PROTECTED = ['/articles', '/evenements']
// Nettoie la valeur : Railway peut entourer les variables de guillemets (format
// dotenv) ; on retire guillemets et espaces superflus pour éviter tout décalage.
const cleanEnv = (value, fallback) =>
  (value ?? fallback).trim().replace(/^["']|["']$/g, '')
const REVIEW_USER = cleanEnv(process.env.REVIEW_USER, 'yogyface')
const REVIEW_PASSWORD = cleanEnv(process.env.REVIEW_PASSWORD, 'reset-2026')

function opsToken() {
  return createHash('sha256').update(`${REVIEW_USER}:${REVIEW_PASSWORD}:ops`).digest('hex')
}

function basicOk(req) {
  const [scheme, encoded] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Basic' || !encoded) return false
  const [user, pass] = Buffer.from(encoded, 'base64').toString().split(':')
  return user === REVIEW_USER && pass === REVIEW_PASSWORD
}

function opsAuthed(req) {
  if (basicOk(req)) return true
  const hit = String(req.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith('yf_ops='))
  return hit?.slice('yf_ops='.length) === opsToken()
}

function denyOps(res) {
  res.set('WWW-Authenticate', 'Basic realm="YoGyFace ops"')
  return res.status(401).type('text').send('Accès restreint.')
}

function logOptin(table, channel, ok, title, email) {
  if (table !== 'Atelier gratuit' && table !== "Liste d'attente") return
  const who = table === 'Atelier gratuit' ? 'Atelier' : 'Liste'
  opsEvent({ channel, ok, title: `${who} · ${title}`, detail: maskEmail(email) })
}

app.use((req, res, next) => {
  const isProtected = REVIEW_PROTECTED.some(
    (p) => req.path === p || req.path.startsWith(p + '/')
  )
  if (!isProtected) return next()

  const [scheme, encoded] = (req.headers.authorization || '').split(' ')
  if (scheme === 'Basic' && encoded) {
    const [user, pass] = Buffer.from(encoded, 'base64').toString().split(':')
    if (user === REVIEW_USER && pass === REVIEW_PASSWORD) return next()
  }

  res.set('WWW-Authenticate', 'Basic realm="YoGyFace - Acces en relecture"')
  return res.status(401).send('Acces restreint - section en relecture.')
})

const PAT = process.env.AIRTABLE_PAT
const BASE_ID = process.env.AIRTABLE_BASE_ID
// Tunnel atelier : autre base que la liste d'attente.
const ATELIER_BASE_ID = process.env.AIRTABLE_ATELIER_BASE_ID || 'appSz9eVZWu6PoA2A'
const ATELIER_TABLE_ID = process.env.AIRTABLE_ATELIER_TABLE_ID || 'tblgeGEVgkZnDxwfR'
const WEBI_APP_URL = (process.env.WEBI_APP_URL || 'https://atelier.yogyface.fr').replace(/\/$/, '')
const IDENTIFY_SECRET = process.env.INSCRIPTION_WEBHOOK_SECRET || ''

/** Upsert users côté webi + hid à poser en cookie. Timeout court : l'Airtable atelier reste la source. */
async function identifyWithWebi(fields, { ip, ua, airtableRecordId } = {}) {
  if (!IDENTIFY_SECRET) return null
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 2500)
  try {
    const r = await fetch(`${WEBI_APP_URL}/api/identify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-webhook-secret': IDENTIFY_SECRET,
      },
      signal: ctrl.signal,
      body: JSON.stringify({
        email: fields.Email,
        firstName: fields['Prénom'],
        phone: fields.Phone,
        source: 'atelier-gratuit',
        form_name: fields.formName,
        client_ip: ip,
        client_user_agent: ua,
        airtableRecordId: airtableRecordId || undefined,
        ...Object.fromEntries(ATTRIBUTION_KEYS.map((k) => [k, fields[k]]).filter(([, v]) => v)),
      }),
    })
    if (!r.ok) return null
    const data = await r.json().catch(() => ({}))
    return { hid: data.hid || null, userId: data.userId || null }
  } catch (e) {
    console.error('identify webi:', e.message || e)
    return null
  } finally {
    clearTimeout(t)
  }
}

async function forwardVenteHit({ hid, path, email, record, ip }) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 2500)
  try {
    const r = await fetch(`${WEBI_APP_URL}/api/vente-hit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({
        hid,
        path,
        email,
        record,
        client_ip: ip,
      }),
    })
    const data = await r.json().catch(() => ({}))
    return { known: !!data.known, hid: data.hid || hid, userId: data.userId || '' }
  } finally {
    clearTimeout(t)
  }
}

/** `sub` du JWT yf_hid, sans vérif (uuid public, déjà dans Airtable). */
function hidUserId(token) {
  try {
    const payload = JSON.parse(Buffer.from(String(token).split('.')[1], 'base64url').toString())
    return typeof payload?.sub === 'string' ? payload.sub : ''
  } catch {
    return ''
  }
}

// Allowlist : seules ces tables sont accessibles via l'API publique
const ALLOWED_TABLES = new Set(['Messages Contact', "Liste d'attente", 'Atelier gratuit'])

// Champs autorisés par table (empêche l'injection de champs arbitraires)
const ALLOWED_FIELDS = {
  'Messages Contact': ['Nom', 'Email', 'Sujet', 'Message'],
  "Liste d'attente": ['Prénom', 'Email', 'Phone'],
  'Atelier gratuit': ['Prénom', 'Email', 'Phone', 'Country', 'Source', 'formName', ...ATTRIBUTION_KEYS],
}

/** Base + id table Airtable (le client n'envoie que le nom logique). */
function airtableTarget(table) {
  if (table === 'Atelier gratuit') {
    return { baseId: ATELIER_BASE_ID, tableId: ATELIER_TABLE_ID }
  }
  return { baseId: BASE_ID, tableId: table }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const sanitize = (value) =>
  typeof value === 'string' ? value.slice(0, 5000).trim() : value

/** Échappe une valeur pour une formule Airtable entre quotes simples. */
const escapeFormula = (value) =>
  String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")

/** Liste d'attente only : même email → on flag, on ne recrée pas. */
async function findByEmail(table, email) {
  const { baseId, tableId } = airtableTarget(table)
  const formula = `LOWER({Email})=LOWER('${escapeFormula(email)}')`
  const url =
    `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}` +
    `?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`
  const r = await fetch(url, { headers: { Authorization: `Bearer ${PAT}` } })
  if (!r.ok) {
    console.error('Airtable lookup error:', r.status)
    return null
  }
  const data = await r.json().catch(() => ({}))
  return data.records?.[0] || null
}

/** Atelier : même email déjà lié au webi Studio courant → pas de 2ᵉ fiche. */
async function findAtelierOnCurrentWebinar(email) {
  const name = studioWebinarName()
  const formula =
    `AND(LOWER({Email})=LOWER('${escapeFormula(email)}'),` +
    `FIND('${escapeFormula(name)}',{Webinar Name}&''))`
  const url =
    `${inscriptionUrl()}?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`
  const r = await fetch(url, { headers: { Authorization: `Bearer ${PAT}` } })
  if (!r.ok) {
    console.error('Airtable atelier dedupe error:', r.status)
    return null
  }
  const data = await r.json().catch(() => ({}))
  return data.records?.[0] || null
}

/** Évite 2 POSTs parallèles (double-clic) avant que Airtable ait la 1ʳᵉ fiche. */
const atelierInflight = new Map()

async function findWaitlistByEmail(email) {
  return findByEmail("Liste d'attente", email)
}

function inscriptionUrl(recordId = '') {
  const { baseId, tableId } = airtableTarget('Atelier gratuit')
  const path = recordId ? `/${recordId}` : ''
  return `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}${path}`
}

const AT_HEADERS = () => ({
  Authorization: `Bearer ${PAT}`,
  'Content-Type': 'application/json',
})

/** Pose users.id sur la fiche atelier (champ texte `yf_hid`). 422 si le champ n'existe pas. */
async function patchAtelierHid(recordId, userId) {
  try {
    const r = await fetch(inscriptionUrl(recordId), {
      method: 'PATCH',
      headers: AT_HEADERS(),
      body: JSON.stringify({ fields: { yf_hid: userId } }),
    })
    if (!r.ok) {
      const err = await r.json().catch(() => ({}))
      console.error('atelier yf_hid:', r.status, err?.error)
    }
  } catch (e) {
    console.error('atelier yf_hid:', e.message || e)
  }
}

/** Visite /vente → même fiche Inscription que l'opt-in (`yf_hid`). */
async function patchInscriptionVente(userId) {
  if (!userId || !PAT) return
  try {
    const formula = `{yf_hid}="${escapeFormula(userId)}"`
    const r = await fetch(
      `${inscriptionUrl()}?maxRecords=1&filterByFormula=${encodeURIComponent(formula)}`,
      { headers: { Authorization: `Bearer ${PAT}` } },
    )
    const data = await r.json().catch(() => ({}))
    const rec = data.records?.[0]
    if (!rec?.id) {
      console.error('vente-hit airtable: no row for', userId)
      return
    }
    const now = new Date().toISOString()
    const first = rec.fields?.vente_page_first_at || now
    const hits = Number(rec.fields?.vente_page_hits || 0) + 1
    const p = await fetch(inscriptionUrl(rec.id), {
      method: 'PATCH',
      headers: AT_HEADERS(),
      body: JSON.stringify({
        fields: {
          opened_vente: true,
          vente_page_first_at: String(first),
          vente_page_last_at: now,
          // Airtable : champ texte, pas number — un int fait 422 sur tout le PATCH.
          vente_page_hits: String(hits),
        },
      }),
    })
    if (!p.ok) {
      const err = await p.json().catch(() => ({}))
      console.error('vente-hit airtable:', p.status, err?.error)
    }
  } catch (e) {
    console.error('vente-hit airtable:', e.message || e)
  }
}

/** 2ᵉ inscription (formulaire ou lien email) : flag pour l'automation mail. */
async function flagWaitlistDuplicate(recordId) {
  const r = await fetch(
    `https://api.airtable.com/v0/${BASE_ID}/${encodeURIComponent("Liste d'attente")}/${recordId}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${PAT}`,
        'Content-Type': 'application/json',
      },
      // Champ serveur only — le client ne peut pas le poser via ALLOWED_FIELDS.
      body: JSON.stringify({ fields: { doubleInscription: 'Oui' } }),
    }
  )
  if (!r.ok) {
    const data = await r.json().catch(() => ({}))
    console.error('Airtable doubleInscription error:', r.status, data?.error)
    return false
  }
  return true
}

app.post('/api/airtable', async (req, res) => {
  try {
    if (!PAT || !BASE_ID) {
      return res.status(500).json({ error: 'Serveur non configuré' })
    }

    const { table, fields } = req.body || {}

    if (!ALLOWED_TABLES.has(table)) {
      return res.status(400).json({ error: 'Table non autorisée' })
    }
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) {
      return res.status(400).json({ error: 'Champs invalides' })
    }

    // Ne conserve que les champs autorisés et nettoie les valeurs
    const allowed = ALLOWED_FIELDS[table]
    const cleanFields = {}
    for (const key of allowed) {
      if (fields[key] !== undefined) cleanFields[key] = sanitize(fields[key])
    }

    if (table === "Liste d'attente" || table === 'Atelier gratuit') {
      const email = cleanFields.Email
      if (!email || !EMAIL_RE.test(String(email))) {
        logOptin(table, 'formulaire', false, 'e-mail invalide', email)
        return res.status(400).json({ error: 'Email invalide' })
      }
      if (!cleanFields['Prénom']) cleanFields['Prénom'] = '—'
    }
    // Atelier : mobile obligatoire (WhatsApp). Liste d'attente reste optionnelle.
    if (table === 'Atelier gratuit') {
      const phone = String(cleanFields.Phone || '').trim()
      const iso = String(cleanFields.Country || '').trim().toUpperCase()
      if (!isValidE164Phone(phone, { iso, mobileOnly: true })) {
        // Même copy que l’opt-in (numéros bidon / peur du spam).
        logOptin(table, 'formulaire', false, 'numéro refusé', cleanFields.Email)
        return res.status(400).json({ error: PHONE_TRUST_MESSAGE })
      }
      cleanFields.Phone = phone
      // Domaine e-mail : typos ciblées + MX (plus de “correction” IA post-optin).
      const emailCheck = await validateEmailDomain(cleanFields.Email)
      if (!emailCheck.ok) {
        logOptin(table, 'formulaire', false, 'domaine refusé', cleanFields.Email)
        return res.status(400).json({
          error: emailDomainErrorMessage(emailCheck),
          code: emailCheck.code,
          ...(emailCheck.suggestion ? { suggestion: emailCheck.suggestion } : {}),
        })
      }
      cleanFields.Email = emailCheck.email
    }

    if (table === "Liste d'attente") {
      const existing = await findByEmail(table, cleanFields.Email)
      if (existing) {
        const flagged = await flagWaitlistDuplicate(existing.id)
        if (!flagged) {
          logOptin(table, 'airtable', false, 'doublon non marqué', cleanFields.Email)
          return res.status(502).json({ error: 'Enregistrement impossible' })
        }
        logOptin(table, 'airtable', true, 'déjà inscrite', cleanFields.Email)
        return res.json({ id: existing.id, existing: true })
      }
    }

    const { baseId, tableId } = airtableTarget(table)

    // Lien Inscription → Webinars (Make SearchRecords). Serveur only, pas ALLOWED_FIELDS.
    if (table === 'Atelier gratuit') {
      const webinarId = await findStudioWebinarId({ baseId: ATELIER_BASE_ID, pat: PAT })
      if (webinarId) cleanFields.Webinars = [webinarId]
      else console.error('atelier webinar: aucun record pour', new Date().toISOString())

      const emailKey = String(cleanFields.Email).trim().toLowerCase()
      // Double-clic : le 2ᵉ POST attend le 1ᵉʳ plutôt que de recréer.
      if (atelierInflight.has(emailKey)) {
        const firstId = await atelierInflight.get(emailKey)
        if (firstId) {
          const out = await identifyWithWebi(cleanFields, {
            ip: req.ip,
            ua: req.headers['user-agent'],
            airtableRecordId: firstId,
          })
          if (out?.hid) setHidCookie(res, out.hid, req)
          if (out?.userId) patchAtelierHid(firstId, out.userId)
          return res.json({ id: firstId, existing: true })
        }
      }

      let resolveInflight = () => {}
      atelierInflight.set(
        emailKey,
        new Promise((resolve) => {
          resolveInflight = resolve
        }),
      )
      try {
        const existing = await findAtelierOnCurrentWebinar(cleanFields.Email)
        if (existing?.id) {
          resolveInflight(existing.id)
          const out = await identifyWithWebi(cleanFields, {
            ip: req.ip,
            ua: req.headers['user-agent'],
            airtableRecordId: existing.id,
          })
          if (out?.hid) setHidCookie(res, out.hid, req)
          if (out?.userId) patchAtelierHid(existing.id, out.userId)
          logOptin(table, 'airtable', true, 'déjà inscrite', cleanFields.Email)
          return res.json({ id: existing.id, existing: true })
        }

        const r = await fetch(
          `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${PAT}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ fields: cleanFields }),
          },
        )
        const data = await r.json().catch(() => ({}))
        if (!r.ok) {
          resolveInflight(null)
          console.error('Airtable error:', r.status, data?.error)
          logOptin(table, 'airtable', false, 'écriture refusée', cleanFields.Email)
          return res.status(502).json({ error: 'Enregistrement impossible' })
        }
        resolveInflight(data.id)

        const out = await identifyWithWebi(cleanFields, {
          ip: req.ip,
          ua: req.headers['user-agent'],
          airtableRecordId: data.id,
        })
        if (out?.hid) setHidCookie(res, out.hid, req)
        if (out?.userId && data.id) patchAtelierHid(data.id, out.userId)
        // Nouvelle fiche seulement (Make partait au record créé). Pas sur un doublon.
        pushAtelierAc(cleanFields)
        logOptin(table, 'airtable', true, 'fiche créée', cleanFields.Email)
        return res.json({ id: data.id })
      } finally {
        atelierInflight.delete(emailKey)
      }
    }

    const r = await fetch(
      `https://api.airtable.com/v0/${baseId}/${encodeURIComponent(tableId)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${PAT}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fields: cleanFields }),
      }
    )

    const data = await r.json().catch(() => ({}))
    if (!r.ok) {
      // On ne renvoie pas le détail Airtable au client (fuite d'info)
      console.error('Airtable error:', r.status, data?.error)
      logOptin(table, 'airtable', false, 'écriture refusée', cleanFields.Email)
      return res.status(502).json({ error: 'Enregistrement impossible' })
    }

    logOptin(table, 'airtable', true, 'fiche créée', cleanFields.Email)
    return res.json({ id: data.id })
  } catch (e) {
    console.error('Server error:', e)
    return res.status(500).json({ error: 'Erreur serveur' })
  }
})

app.post('/api/vente-hit', async (req, res) => {
  try {
    const pathName = String(req.body?.path || '/vente').split('?')[0]
    const hid = req.body?.h || req.body?.hid || readHidCookie(req)
    const email = String(req.body?.email || '').replace(/ /g, '+').trim()
    const record = req.body?.record !== false
    const out = await forwardVenteHit({
      hid,
      path: pathName,
      email,
      record,
      ip: req.ip,
    })
    if (out.hid) setHidCookie(res, out.hid, req)
    const userId = out.userId || hidUserId(hid)
    const isVente = pathName === '/vente' || pathName === '/vente-vip' || pathName === '/vente-10x' || pathName === '/vente-6x' || pathName === '/vente-2x' || pathName === '/studio-janvier'
    if (record && isVente && userId) {
      patchInscriptionVente(userId).catch((e) => console.error('vente-hit airtable:', e))
    }
    return res.json({ ok: true, known: out.known || !!userId })
  } catch (e) {
    console.error('vente-hit:', e)
    return res.json({ ok: true, known: false })
  }
})

/** Beacon funnel (open / watch / cta / whatsapp) → PATCH Inscriptions. */
app.post('/api/funnel/track', async (req, res) => {
  try {
    const body = req.body || {}
    const page = String(body.page || '')
    const event = String(body.event || '')
    const recordId = String(body.recordId || body.rid || '')
    const email = String(body.email || '').replace(/ /g, '+').trim()
    const hid = body.h || body.hid || readHidCookie(req)
    const userId = hidUserId(hid)
    const result = await upsertFunnelTrack(
      {
        page,
        event,
        recordId,
        email,
        userId,
        watchPct: body.watchPct,
        watchSec: body.watchSec,
      },
      { pat: PAT, baseId: ATELIER_BASE_ID, tableId: ATELIER_TABLE_ID },
    )
    if (result.error === 'INVALID_PAGE' || result.error === 'INVALID_EVENT') {
      return res.status(400).json({ error: result.error })
    }
    if (result.error === 'AIRTABLE_NOT_CONFIGURED') {
      return res.status(500).json({ error: 'Serveur non configuré' })
    }
    // not_found / skip / ok → 200 (client fire-and-forget)
    return res.json(result)
  } catch (e) {
    console.error('funnel track:', e)
    return res.status(500).json({ error: 'Erreur serveur' })
  }
})

/** Liste VIP janvier : tag AC. Appelé par le navigateur (pas au GET : scanners mail). */
app.post('/api/janvier/vip', async (req, res) => {
  const email = String(req.body?.email || '').replace(/ /g, '+').trim().slice(0, 200)
  const prenom = String(req.body?.prenom || '').trim().slice(0, 80)
  const source = req.body?.source === '1clic' ? '1clic' : 'quiz'
  if (!EMAIL_RE.test(email) || email === '%EMAIL%') {
    return res.status(400).json({ error: 'Email invalide' })
  }
  try {
    const out = await pushJanvierVip({ email, prenom, source })
    return res.json({ ok: true, skipped: !!out?.skipped })
  } catch {
    return res.status(502).json({ error: 'Inscription impossible pour le moment' })
  }
})

/** .ics atelier Studio (prochain live 20h Paris) — Apple / clients natifs. */
app.get('/api/calendar/atelier', (_req, res) => {
  try {
    const ics = buildStudioIcs()
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="atelier-yogyface.ics"')
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).send(ics)
  } catch (e) {
    console.error('calendar ics:', e)
    return res.status(500).type('text').send('ICS unavailable')
  }
})

app.get('/api/replay', handleReplayYoutube)
app.post('/api/check-email', handleCheckEmail)
app.post('/api/capi-event', handleCapiEvent)
app.post('/api/stripe/checkout', createCheckoutSession)
app.get('/api/stripe/session', getCheckoutSession)
app.post('/api/stripe/upsell', chargeUpsell)

const pingHits = new Map()

app.get('/ops', (req, res) => {
  if (!opsAuthed(req)) return denyOps(res)
  res.setHeader(
    'Set-Cookie',
    `yf_ops=${opsToken()}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`,
  )
  return res.type('html').send(opsPageHtml())
})

app.get('/api/ops/stream', (req, res) => {
  if (!opsAuthed(req)) return denyOps(res)
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  })
  res.flushHeaders?.()
  res.write(`event: snapshot\ndata: ${JSON.stringify(opsSnapshot())}\n\n`)
  const stop = opsSubscribe((event) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`)
  })
  const beat = setInterval(() => res.write(':\n\n'), 15_000)
  req.on('close', () => {
    clearInterval(beat)
    stop()
  })
})

app.post('/api/ops/ping', (req, res) => {
  if (req.body?.step !== 'phone') return res.status(400).end()
  const ip = req.ip || '0'
  const now = Date.now()
  const recent = (pingHits.get(ip) || []).filter((t) => now - t < 60_000)
  if (recent.length >= 20) return res.status(429).end()
  recent.push(now)
  pingHits.set(ip, recent)
  const source = req.body?.source === 'liste' ? 'Liste' : 'Atelier'
  opsEvent({ channel: 'formulaire', ok: false, title: `${source} · numéro refusé`, detail: 'avant envoi' })
  return res.status(204).end()
})

const DIST = path.join(__dirname, 'dist')
const NOT_FOUND = path.join(DIST, '404.html')

// Vieilles URLs Systeme.io (GSC 404 / clics encore actifs) + liens externes.
const LEGACY_REDIRECTS = {
  '/yogyface-reset': '/programme',
  '/pol-co': '/',
  '/vente-upsell-test': '/vente',
  // Pages empilées retirées : l’item 3 débloque déjà 1, 2 et 3.
  '/video-123': '/video-03',
  '/cadeaux-123': '/cadeau3',
  // Diagnostic Typeform / outil externe (sans email ni UTM).
  '/diagnosticrevelateurygf': 'https://diagnostic.yogyface.fr/fw3rd9m9d',
  // LP du quiz de Noël renommées par Marin (21/12/2026), query (email, prenom…) conservée.
  '/vip-janvier': '/quizz-de-noel-c',
  '/vip-janvier-froides': '/quizz-de-noel-f',
}

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  const q = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : ''
  const dest = LEGACY_REDIRECTS[req.path]
  // Absolu = destination figée (pas de query/hash reportés).
  if (dest?.startsWith('http')) return res.redirect(301, dest)
  if (dest) return res.redirect(301, dest + q)
  // /programme.html → /programme (évite le doublon indexable).
  if (req.path.endsWith('.html')) {
    const clean = req.path === '/index.html' ? '/' : req.path.slice(0, -5)
    return res.redirect(301, clean + q)
  }
  if (req.path.length > 1 && req.path.endsWith('/')) {
    return res.redirect(301, req.path.slice(0, -1) + q)
  }
  next()
})

// /programme sert dist/programme.html (sinon Express tombait sur index.html).
app.use(express.static(DIST, { extensions: ['html'] }))

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next()
  res.status(404)
  if (fs.existsSync(NOT_FOUND)) return res.sendFile(NOT_FOUND)
  res.type('html').send('Page introuvable')
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`✅ Serveur YoGyFace en écoute sur le port ${PORT}`))
