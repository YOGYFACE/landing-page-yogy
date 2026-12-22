import test from 'node:test'
import assert from 'node:assert/strict'
import { createLimiter, PRIORITY } from '../../lib/airtable-limiter.js'
import {
  QUIZ_FIELDS as F,
  createProgressStore,
  parseProgressBody,
  parseQuizBody,
  quizProgress,
  saveQuiz,
} from '../../lib/janvier-quiz-server.js'

const json = (data, status = 200) => ({ ok: status < 400, status, json: async () => data })

test('file Airtable : 4 requêtes par seconde au plus, envoi final avant les sauvegardes', async () => {
  let t = 0
  const starts = []
  const lim = createLimiter({ rps: 4, now: () => t, sleep: async (ms) => { t += ms } })
  const order = []
  const job = (name) => async () => { starts.push(t); order.push(name) }
  await Promise.all([
    lim.schedule(job('p1'), PRIORITY.progress),
    lim.schedule(job('p2'), PRIORITY.progress),
    lim.schedule(job('v'), PRIORITY.visit),
    lim.schedule(job('s'), PRIORITY.submit),
  ])
  // p1 part tout de suite (file vide), puis priorité : envoi final, visite, sauvegarde.
  assert.deepEqual(order, ['p1', 's', 'v', 'p2'])
  for (let i = 1; i < starts.length; i++) assert.ok(starts[i] - starts[i - 1] >= 250)
})

test('file Airtable : un 429 met en pause 30 s puis relance', async () => {
  let t = 0
  let n = 0
  const lim = createLimiter({ now: () => t, sleep: async (ms) => { t += ms } })
  const f = lim.limitedFetch(async () => (++n === 1 ? json({}, 429) : json({ ok: 1 })), PRIORITY.submit)
  const res = await f('u')
  assert.equal(n, 2)
  assert.equal(res.status, 200)
  assert.ok(t >= 30_000)
})

test('progression : questions répondues sur le total', () => {
  assert.deepEqual(quizProgress({ zone: 'Mon front', age: '' }, 'chaudes'), { answered: 1, total: 14 })
  assert.equal(quizProgress({}, 'froides').total, 15)
})

test('sauvegarde : il faut une fiche ou un email, et au moins une réponse', () => {
  assert.equal(parseProgressBody({ sessionId: 'abc12345', answers: { zone: 'Mon front' } }).ok, false)
  assert.equal(parseProgressBody({ sessionId: 'abc12345', airtableRecordID: 'recAAAAAAAAAAAAAA', answers: {} }).ok, false)
  const p = parseProgressBody({ sessionId: 'abc12345', email: 'A@b.co', answers: { zone: 'Mon front', pirate: 'x' } })
  assert.equal(p.ok, true)
  assert.deepEqual(p.answers, { zone: 'Mon front' })
})

test('sauvegarde : recherche, création groupée, puis mise à jour de la même ligne', async () => {
  const calls = []
  const doFetch = async (url, init = {}) => {
    const body = init.body ? JSON.parse(init.body) : null
    calls.push({ url, method: init.method || 'GET', body })
    if (!init.method) return json({ records: [] })
    if (init.method === 'POST') return json({ records: body.records.map((_, i) => ({ id: `recROW${i}ROWROWROWR` })) })
    return json({ records: [] })
  }
  const store = createProgressStore({ fetch: doFetch, pat: 'p', baseId: 'appX', launchTableId: 'tblL' })
  const a = parseProgressBody({ sessionId: 'sess-aaaa', airtableRecordID: 'recAAAAAAAAAAAAAA', answers: { zone: 'Mon front' } })
  const b = parseProgressBody({ sessionId: 'sess-bbbb', email: 'b@b.co', segment: 'froides', answers: { age: '45 à 54 ans' } })
  store.push(a)
  store.push(b)
  await store.flush()
  assert.deepEqual(calls.map((c) => c.method), ['GET', 'POST'])
  assert.equal(calls[1].body.records.length, 2)
  const f = calls[1].body.records[0].fields
  assert.equal(f[F.statut], 'En cours')
  assert.equal(f[F.progression], '1/14')
  assert.equal(f[F.session], 'sess-aaaa')
  assert.deepEqual(f[F.inscription], ['recAAAAAAAAAAAAAA'])

  store.push({ ...a, answers: { zone: 'Mon front', age: '35-44 ans' } })
  await store.flush()
  assert.equal(calls[2].method, 'PATCH')
  assert.equal(calls[2].body.records[0].id, 'recROW0ROWROWROWR')
  assert.equal(calls[2].body.records[0].fields[F.progression], '2/14')

  // Envoi final : même ligne, plus de sauvegarde ensuite.
  assert.equal(await store.finish('sess-aaaa', async () => new Map()), 'recROW0ROWROWROWR')
  assert.equal(store.push(a), false)
})

test('envoi final : complète la ligne créée pendant le quiz (Statut Terminé)', async () => {
  const FULL = {
    zone: 'Mon regard', probleme: 'Cernes', age: '45-54 ans', peau_epaisseur: 'Normale', temps: '10 minutes',
    peau_reaction: 'Rien de particulier', tensions: ['Aucune'], habitudes: ['Aucune'], moment: 'Le soir',
    niveau: "J'ai juste vu ton atelier", precautions: ['Aucune'], objectif: 'Un visage plus reposé',
  }
  const calls = []
  const doFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null })
    if (url.endsWith('/recAAAAAAAAAAAAAA')) return json({ id: 'recAAAAAAAAAAAAAA', fields: { Email: 'a@b.co' } })
    return json({ id: 'recROW0ROWROWROWR' })
  }
  const progress = { finish: async () => 'recROW0ROWROWROWR' }
  const q = parseQuizBody({ email: 'a@b.co', airtableRecordID: 'recAAAAAAAAAAAAAA', sessionId: 'sess-aaaa', answers: FULL })
  assert.equal(q.ok, true, JSON.stringify(q))
  const out = await saveQuiz(q, { fetch: doFetch, pat: 'p', baseId: 'appX', tableId: 'tblY', launchTableId: 'tblL', progress })
  assert.equal(out.recordId, 'recROW0ROWROWROWR')
  assert.equal(calls[1].method, 'PATCH')
  assert.equal(calls[1].url, 'https://api.airtable.com/v0/appX/tblL/recROW0ROWROWROWR')
  assert.equal(calls[1].body.fields[F.statut], 'Terminé')
  assert.equal(calls[1].body.fields[F.progression], '14/14')
})
