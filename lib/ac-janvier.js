// Liste VIP du launch de janvier 2027 → ActiveCampaign.
// Upsert du contact (email + prénom) puis tags « [janv27] liste VIP » + source.
// On ne touche ni aux listes ni au statut d’abonnement : un contact désinscrit
// le reste. Les tags sont cherchés par nom et créés s’ils manquent.

import { maskEmail, opsEvent } from './ops-log.js'
import { acErrorRetries, atelierFirstName } from './ac-atelier.js'
import { JANV_VIP_SOURCES, JANV_VIP_TAG } from '../src/lib/janvier-launch.js'

const tagIdCache = new Map()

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

/** Id du tag `name` (type contact). Créé s’il n’existe pas. */
export async function ensureTagId(name, { fetch: doFetch, baseUrl, apiKey, cache = tagIdCache }) {
  if (cache.has(name)) return cache.get(name)
  const found = await acCall(doFetch, baseUrl, apiKey, 'GET', `tags?search=${encodeURIComponent(name)}&limit=100`)
  const hit = (found?.tags || []).find((t) => String(t.tag).trim() === name)
  let id = hit?.id
  if (!id) {
    const created = await acCall(doFetch, baseUrl, apiKey, 'POST', 'tags', {
      tag: { tag: name, tagType: 'contact', description: 'Launch janvier 2027 (landing-page-yogy)' },
    })
    id = created?.tag?.id
  }
  if (!id) throw new Error(`AC tag introuvable : ${name}`)
  cache.set(name, String(id))
  return String(id)
}

/**
 * Upsert + tags. `source` : 'quiz' | '1clic'. Sans URL ou clé : no-op.
 * @returns {Promise<{ id?: string, skipped?: boolean }>}
 */
export async function syncJanvierVip({ email, prenom = '', source = 'quiz' }, {
  fetch: doFetch = globalThis.fetch,
  baseUrl,
  apiKey,
  cache,
} = {}) {
  const em = String(email || '').trim().toLowerCase()
  const url = String(baseUrl || '').replace(/\/$/, '')
  if (!em || !url || !apiKey) return { skipped: true }
  const firstName = atelierFirstName(prenom)
  const opts = { fetch: doFetch, baseUrl: url, apiKey, ...(cache ? { cache } : {}) }

  const synced = await acCall(doFetch, url, apiKey, 'POST', 'contact/sync', {
    contact: { email: em, ...(firstName ? { firstName } : {}) },
  })
  const id = synced?.contact?.id
  if (!id) throw new Error('AC sync sans id')

  const names = [JANV_VIP_TAG, JANV_VIP_SOURCES[source]].filter(Boolean)
  for (const name of names) {
    const tagId = await ensureTagId(name, opts)
    // Tag déjà posé : AC répond 422 ou renvoie la liaison existante. Les deux vont.
    try {
      await acCall(doFetch, url, apiKey, 'POST', 'contactTags', {
        contactTag: { contact: String(id), tag: tagId },
      })
    } catch (err) {
      if (err.status !== 422) throw err
    }
  }
  return { id: String(id) }
}

/** Route : 1 essai + 1 nouvel essai si réseau / 429 / 5xx. Journal /ops. */
export async function pushJanvierVip(input, opts = {}) {
  const baseUrl = opts.baseUrl || process.env.ACTIVECAMPAIGN_API_URL
  const apiKey = opts.apiKey || process.env.ACTIVECAMPAIGN_API_KEY
  const who = maskEmail(input?.email)
  if (!baseUrl || !apiKey) {
    opsEvent({ channel: 'activecampaign', ok: false, title: 'VIP janvier · clés absentes', detail: who })
    return { skipped: true }
  }
  let last
  for (let i = 0; i < 2; i++) {
    try {
      const out = await syncJanvierVip(input, { ...opts, baseUrl, apiKey })
      opsEvent({ channel: 'activecampaign', ok: true, title: `VIP janvier · ${input.source}`, detail: who })
      return out
    } catch (err) {
      last = err
      if (!acErrorRetries(err)) break
      await new Promise((r) => setTimeout(r, opts.retryMs ?? 1500))
    }
  }
  console.error('AC VIP janvier:', last?.message || last)
  opsEvent({ channel: 'activecampaign', ok: false, title: 'VIP janvier · échec', detail: who })
  throw last
}
