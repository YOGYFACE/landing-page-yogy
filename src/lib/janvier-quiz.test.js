import test from 'node:test'
import assert from 'node:assert/strict'
import {
  NO_ZONE2,
  QUIZ_CHAUDES,
  answersSummary,
  preoccupationFor,
  sanitizeAnswers,
  stepAnswered,
  toggleMulti,
  visibleSteps,
} from './janvier-quiz.js'
import { parseQuizBody, quizAirtableFields, saveQuiz } from '../../lib/janvier-quiz-server.js'

const FULL = {
  zone: 'Regard',
  probleme: 'Cernes ou poches',
  zone2: 'Cou',
  probleme2: 'Double menton',
  age: '45-54 ans',
  peau_epaisseur: 'Normale',
  temps: '10 minutes',
  peau_reaction: 'Plutôt sèche',
  tensions: ['Maux de tête'],
  habitudes: ['Aucune'],
  moment: 'Le soir',
  niveau: "J'ai juste vu ton atelier",
  precautions: ['Aucune'],
  objectif: 'Un regard plus ouvert',
  priorite_laury: 'Mes cernes',
}

test('15 écrans max, probleme2 seulement si une 2e zone', () => {
  assert.equal(QUIZ_CHAUDES.length, 16)
  assert.equal(visibleSteps(QUIZ_CHAUDES, { zone2: NO_ZONE2 }).length, 15)
  assert.equal(visibleSteps(QUIZ_CHAUDES, { zone2: 'Cou' }).length, 16)
})

test('choix exclusif « Aucune »', () => {
  assert.deepEqual(toggleMulti(['Maux de tête'], 'Aucune', 'Aucune'), ['Aucune'])
  assert.deepEqual(toggleMulti(['Aucune'], 'Maux de tête', 'Aucune'), ['Maux de tête'])
  assert.deepEqual(toggleMulti(['Maux de tête'], 'Maux de tête', 'Aucune'), [])
})

test('problèmes dépendants de la zone, préoccupation Airtable', () => {
  const step = QUIZ_CHAUDES[1]
  assert.equal(stepAnswered(step, 'Bajoues', { zone: 'Regard' }), false)
  assert.equal(stepAnswered(step, 'Pattes d\'oie', { zone: 'Regard' }), true)
  assert.equal(preoccupationFor('Regard', 'Cernes ou poches'), 'Regard fatigué / cernes')
  assert.equal(preoccupationFor('Cou', 'Rides du cou'), 'Double menton')
})

test('sanitize : garde les choix connus, signale les manquants', () => {
  const { answers, missing } = sanitizeAnswers({ ...FULL, probleme: 'Inventé', tensions: ['Aucune', 'Maux de tête'], extra: 'x' })
  assert.deepEqual(missing, ['probleme'])
  assert.deepEqual(answers.tensions, ['Aucune'])
  assert.equal(answers.extra, undefined)
  const ok = sanitizeAnswers(FULL)
  assert.deepEqual(ok.missing, [])
  const noZone2 = sanitizeAnswers({ ...FULL, zone2: NO_ZONE2 })
  assert.equal(noZone2.answers.probleme2, undefined)
  assert.match(answersSummary(ok.answers), /Et sur cou, qu'est-ce qui te gêne le plus \?\n→ Double menton/)
})

test('corps serveur : email, recordID, photo', () => {
  assert.equal(parseQuizBody({ email: 'x' }).ok, false)
  const q = parseQuizBody({ email: 'A@B.CO', airtableRecordID: '%AIRTABLERECORDID%', answers: FULL, photo: { type: 'image/gif', data: 'xx' } })
  assert.equal(q.ok, true)
  assert.equal(q.email, 'a@b.co')
  assert.equal(q.recordId, '')
  assert.equal(q.photo, null)
  assert.equal(q.variant, 'chaudes')
  const f = quizAirtableFields({ variant: 'chaudes', answers: q.answers, now: new Date('2026-12-22T10:00:00Z') })
  assert.equal(f.quiz_janv27_preoccupation, 'Regard fatigué / cernes')
  assert.equal(JSON.parse(f.quiz_janv27_json).age, '45-54 ans')
})

test('save : ligne de l’URL si son email correspond, puis PATCH et photo', async () => {
  const calls = []
  const doFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null })
    if (url.includes('/recAAAAAAAAAAAAAA?')) return { ok: true, json: async () => ({ id: 'recAAAAAAAAAAAAAA', fields: { Email: 'A@b.co ' } }) }
    return { ok: true, json: async () => ({ id: 'recAAAAAAAAAAAAAA' }) }
  }
  const q = parseQuizBody({ email: 'a@b.co', airtableRecordID: 'recAAAAAAAAAAAAAA', answers: FULL, photo: { type: 'image/jpeg', data: 'aGVsbG8=' } })
  const out = await saveQuiz(q, { fetch: doFetch, pat: 'p', baseId: 'appX', tableId: 'tblY' })
  assert.deepEqual(out, { recordId: 'recAAAAAAAAAAAAAA', photo: true })
  assert.equal(calls[1].method, 'PATCH')
  assert.match(calls[2].url, /^https:\/\/content\.airtable\.com\/v0\/appX\/recAAAAAAAAAAAAAA\/quiz_janv27_photo\/uploadAttachment$/)
})

test('save : email différent sur la ligne de l’URL → recherche, sinon création', async () => {
  const calls = []
  const doFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET' })
    if (url.includes('/recAAAAAAAAAAAAAA?')) return { ok: true, json: async () => ({ id: 'recAAAAAAAAAAAAAA', fields: { Email: 'autre@x.fr' } }) }
    if (url.includes('filterByFormula')) return { ok: true, json: async () => ({ records: [] }) }
    return { ok: true, json: async () => ({ id: 'recNEWNEWNEWNEWNE' }) }
  }
  const q = parseQuizBody({ email: 'a@b.co', airtableRecordID: 'recAAAAAAAAAAAAAA', answers: FULL })
  const out = await saveQuiz(q, { fetch: doFetch, pat: 'p', baseId: 'appX', tableId: 'tblY' })
  assert.equal(out.recordId, 'recNEWNEWNEWNEWNE')
  assert.deepEqual(calls.map((c) => c.method), ['GET', 'GET', 'POST', 'PATCH'])
})

test('froides : quiz C1 + ajouts, sous-question par zone, préoccupation', async () => {
  const { QUIZ_FROIDES, PROBLEMES_FROIDES, resolve } = await import('./janvier-quiz.js')
  assert.equal(QUIZ_FROIDES.length, 15)
  assert.deepEqual(QUIZ_FROIDES.slice(0, 4).map((s) => s.id), ['age', 'zone', 'probleme', 'depuis'])
  assert.equal(resolve(QUIZ_FROIDES[2].title, { zone: 'Mes joues' }), "Sur tes joues, qu'est-ce qui te gêne le plus ?")
  assert.equal(preoccupationFor('Mon front', 'Bourrelet au-dessus des sourcils', PROBLEMES_FROIDES), 'Paupières tombantes')
  const q = parseQuizBody({
    segment: 'froides',
    email: 'a@b.co',
    answers: {
      age: '45 à 54 ans', zone: 'Mon regard', probleme: 'Cernes', depuis: 'Depuis 1 ou 2 ans',
      peau_epaisseur: 'Normale', peau_reaction: 'Rien de particulier', essais: ['Crèmes anti-âge'],
      resultat: "Je n'ai vu aucune différence", habitude: 'Je fume', tensions: ['Aucune'],
      connais: "J'ai vu des vidéos", envie: 'Retrouver confiance en moi', temps: '10 minutes',
    },
  })
  assert.equal(q.ok, true)
  assert.equal(q.variant, 'froides')
  assert.equal(quizAirtableFields({ variant: 'froides', answers: q.answers }).quiz_janv27_preoccupation, 'Regard fatigué / cernes')
})
