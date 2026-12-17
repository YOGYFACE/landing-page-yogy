// Opt-in atelier → ActiveCampaign. Remplace le scénario Make
// « AAA - GET CONTACT FROM OPTIN PAGE - AIRTABLE ».
// On ne supprime pas le contact (un delete réabonne quelqu’un qui s’était désinscrit).
// On n’efface pas les autres champs (lien live, date, fbp…). On écrase seulement
// les champs de cet opt-in. Si le lead est encore dans YOGY-WEBI-MARDI, on l’en
// sort, puis on retire et on repose le tag : la condition « pas déjà dans
// l’automation » le laisse alors rentrer (opt-in après un webinaire raté).

import { maskEmail, opsEvent } from './ops-log.js'

/** Tag AC « [atelier] registered ». */
export const ATELIER_TAG_ID = '66'

/** Nom exact de l’automation dont le déclencheur est ce tag. */
export const WEBI_AUTOMATION_NAME = 'YOGY-WEBI-MARDI'

/** Attentes après un échec réseau / 429 / 5xx. 1 min, 5 min, 15 min. */
export const AC_RETRY_MS = [60_000, 300_000, 900_000]

/** 1 = encore dans l’automation. 2 = terminée, la condition AC la laisse déjà rentrer. */
const ENROLLMENT_DONE = '2'

/** IDs des custom fields, les mêmes que l’upsert Make. */
export const AC_FIELD = {
  utmSource: '7',
  utmMedium: '8',
  utmCampaign: '9',
  utmContent: '10',
  country: '11',
  adName: '18',
  adgroupName: '19',
  campaignId: '20',
  adsetId: '21',
  placement: '22',
  campaignName: '23',
  formName: '32',
}

function text(value) {
  return String(value ?? '').trim()
}

/** capitalize(lower()) de Make. « — » (prénom absent) n’est pas un prénom. */
export function atelierFirstName(raw) {
  const s = text(raw)
  if (!s || s === '—') return ''
  const lower = s.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

/**
 * Corps contact/sync. Branche Make « téléphone valide » :
 * utm_source et placement reçoivent `placement`, utm_medium est forcé à paid,
 * utm_campaign reçoit campaign_id. Les champs vides ne partent pas.
 */
export function atelierAcContact(fields = {}) {
  const email = text(fields.Email).toLowerCase()
  if (!email) return null
  const firstName = atelierFirstName(fields['Prénom'])
  const phone = text(fields.Phone)
  const pairs = [
    [AC_FIELD.utmSource, fields.placement],
    [AC_FIELD.utmMedium, 'paid'],
    [AC_FIELD.utmCampaign, fields.campaign_id],
    [AC_FIELD.utmContent, fields.utm_content],
    [AC_FIELD.country, fields.Country],
    [AC_FIELD.adName, fields.ad_name],
    [AC_FIELD.adgroupName, fields.adgroup_name],
    [AC_FIELD.campaignId, fields.campaign_id],
    [AC_FIELD.adsetId, fields.adset_id],
    [AC_FIELD.placement, fields.placement],
    [AC_FIELD.campaignName, fields.campaign_name],
    [AC_FIELD.formName, fields.formName],
  ]
  const fieldValues = pairs
    .map(([field, raw]) => ({ field, value: text(raw) }))
    .filter((row) => row.value)
  return {
    email,
    ...(firstName ? { firstName } : {}),
    ...(phone ? { phone } : {}),
    fieldValues,
  }
}

/** Erreur qui peut passer en réessayant. Un 4xx (clé, payload) non. */
export function acErrorRetries(err) {
  const status = Number(err?.status)
  if (!status) return true
  return status === 429 || status >= 500
}

/** Inscriptions encore actives dans cette automation (id de la liaison, pas de l’automation). */
export function activeEnrollmentIds(rows, automationId) {
  if (!automationId) return []
  const want = String(automationId)
  return (rows || [])
    .filter((row) => {
      const id = String(row?.automation || row?.seriesid || '')
      return id === want && String(row?.status ?? '1') !== ENROLLMENT_DONE
    })
    .map((row) => String(row.id || ''))
    .filter(Boolean)
}

let cachedAutomationId = ''

async function acCall(doFetch, baseUrl, apiKey, method, path, body) {
  const res = await doFetch(`${baseUrl}/api/3/${path}`, {
    method,
    headers: { 'Api-Token': apiKey, 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  if (res.ok) {
    if (res.status === 204) return {}
    return res.json().catch(() => ({}))
  }
  const err = new Error(`AC ${method} ${path} ${res.status}`)
  err.status = res.status
  throw err
}

async function automationIdByName(doFetch, url, apiKey, name) {
  if (cachedAutomationId) return cachedAutomationId
  for (let offset = 0; offset < 400; offset += 100) {
    const data = await acCall(doFetch, url, apiKey, 'GET', `automations?limit=100&offset=${offset}`)
    const rows = data?.automations || []
    const hit = rows.find((row) => text(row?.name) === name)
    if (hit?.id) {
      cachedAutomationId = String(hit.id)
      return cachedAutomationId
    }
    if (rows.length < 100) break
  }
  console.error(`AC atelier: automation « ${name} » introuvable`)
  return ''
}

/**
 * Upsert, sortie de YOGY-WEBI-MARDI si le lead y est encore, puis reset du tag.
 * `automationId: null` saute la sortie (tests). Sans URL ou clé : no-op.
 */
export async function syncAtelierAc(fields, {
  fetch: doFetch = globalThis.fetch,
  baseUrl,
  apiKey,
  tagId = ATELIER_TAG_ID,
  automationId,
  automationName = WEBI_AUTOMATION_NAME,
} = {}) {
  const contact = atelierAcContact(fields)
  const url = String(baseUrl || '').replace(/\/$/, '')
  if (!contact || !url || !apiKey) return { skipped: true }

  const synced = await acCall(doFetch, url, apiKey, 'POST', 'contact/sync', { contact })
  const id = synced?.contact?.id
  if (!id) throw new Error('AC sync sans id')

  // Sortir AVANT de reposer le tag : sinon « pas déjà dans l’automation » bloque.
  const autoId = automationId === null
    ? ''
    : (automationId || await automationIdByName(doFetch, url, apiKey, automationName))
  if (autoId) {
    const enrolled = await acCall(doFetch, url, apiKey, 'GET', `contacts/${id}/contactAutomations`)
    for (const linkId of activeEnrollmentIds(enrolled?.contactAutomations, autoId)) {
      await acCall(doFetch, url, apiKey, 'DELETE', `contactAutomations/${linkId}`)
    }
  }

  const listed = await acCall(doFetch, url, apiKey, 'GET', `contacts/${id}/contactTags`)
  const current = (listed?.contactTags || []).find((row) => String(row.tag) === String(tagId))
  // Retirer puis reposer : un tag déjà présent ne relance pas l’automation.
  if (current?.id) {
    await acCall(doFetch, url, apiKey, 'DELETE', `contactTags/${current.id}`)
  }
  await acCall(doFetch, url, apiKey, 'POST', 'contactTags', {
    contactTag: { contact: String(id), tag: String(tagId) },
  })
  return { id: String(id) }
}

/**
 * Après une nouvelle fiche Airtable. N’attend pas la réponse : l’opt-in reste rapide.
 * Réseau, 429 et 5xx : 3 essais (1 min, 5 min, 15 min). Un redémarrage du serveur
 * abandonne l’attente en cours.
 */
export function pushAtelierAc(fields, opts = {}) {
  const baseUrl = opts.baseUrl || process.env.ACTIVECAMPAIGN_API_URL
  const apiKey = opts.apiKey || process.env.ACTIVECAMPAIGN_API_KEY
  if (!baseUrl || !apiKey) {
    console.error('AC atelier: ACTIVECAMPAIGN_API_URL / ACTIVECAMPAIGN_API_KEY manquants')
    opsEvent({ channel: 'activecampaign', ok: false, title: 'Clés absentes', detail: maskEmail(fields?.Email) })
    return Promise.resolve({ skipped: true })
  }
  const who = maskEmail(fields?.Email)
  const delays = opts.delays || AC_RETRY_MS
  const attempts = opts.attempts ?? delays.length + 1
  const sleep = opts.sleep || ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))
  const run = async () => {
    let last
    for (let i = 0; i < attempts; i++) {
      try {
        const out = await syncAtelierAc(fields, { ...opts, baseUrl, apiKey })
        if (!out?.skipped && !out?.error) {
          opsEvent({ channel: 'activecampaign', ok: true, title: 'Tag reposé', detail: who })
        }
        return out
      } catch (err) {
        last = err
        const wait = delays[i]
        if (wait == null || !acErrorRetries(err)) break
        console.error(`AC atelier: ${err.message}, nouvel essai dans ${Math.round(wait / 1000)}s`)
        opsEvent({
          channel: 'activecampaign',
          ok: null,
          title: 'Nouvel essai',
          detail: `${who} · ${Math.round(wait / 1000)}s`,
        })
        await sleep(wait)
      }
    }
    console.error('AC atelier: abandon', last?.message || last)
    opsEvent({ channel: 'activecampaign', ok: false, title: 'Abandon', detail: who })
    return { error: true }
  }
  return run()
}
