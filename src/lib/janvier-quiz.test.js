import test from 'node:test'
import assert from 'node:assert/strict'
import {
  QUIZ_CHAUDES,
  answersSummary,
  preoccupationFor,
  sanitizeAnswers,
  stepAnswered,
  toggleMulti,
  visibleSteps,
} from './janvier-quiz.js'
import { QUIZ_FIELDS as F, parseQuizBody, quizAirtableFields, saveQuiz } from '../../lib/janvier-quiz-server.js'

const FULL = {
  zone: 'Mon regard',
  probleme: 'Cernes',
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

test('chaudes : 13 questions + photo, pas de 2e zone', () => {
  assert.equal(QUIZ_CHAUDES.length, 14)
  assert.equal(visibleSteps(QUIZ_CHAUDES, {}).length, 14)
  assert.ok(!QUIZ_CHAUDES.some((s) => s.id === 'zone2'))
})

test('choix exclusif « Aucune »', () => {
  assert.deepEqual(toggleMulti(['Maux de tête'], 'Aucune', 'Aucune'), ['Aucune'])
  assert.deepEqual(toggleMulti(['Aucune'], 'Maux de tête', 'Aucune'), ['Maux de tête'])
  assert.deepEqual(toggleMulti(['Maux de tête'], 'Maux de tête', 'Aucune'), [])
})

test('problèmes dépendants de la zone, préoccupation Airtable', () => {
  const step = QUIZ_CHAUDES[1]
  assert.equal(stepAnswered(step, 'Bajoues', { zone: 'Mon regard' }), false)
  assert.equal(stepAnswered(step, 'Pattes d\'oie', { zone: 'Mon regard' }), true)
  assert.equal(preoccupationFor('Mon regard', 'Cernes'), 'Regard fatigué / cernes')
  assert.equal(preoccupationFor('Mon cou', 'Rides du cou'), 'Double menton')
})

test('sanitize : garde les choix connus, signale les manquants', () => {
  const { answers, missing } = sanitizeAnswers({ ...FULL, probleme: 'Inventé', tensions: ['Aucune', 'Maux de tête'], extra: 'x' })
  assert.deepEqual(missing, ['probleme'])
  assert.deepEqual(answers.tensions, ['Aucune'])
  assert.equal(answers.extra, undefined)
  const ok = sanitizeAnswers(FULL)
  assert.deepEqual(ok.missing, [])
  assert.match(answersSummary(ok.answers), /Tu as quel âge \?\n→ 45-54 ans/)
})

test('corps serveur : email, recordID, photo', () => {
  assert.equal(parseQuizBody({ email: 'x' }).ok, false)
  const q = parseQuizBody({ email: 'A@B.CO', airtableRecordID: '%AIRTABLERECORDID%', answers: FULL, photo: { type: 'image/gif', data: 'xx' } })
  assert.equal(q.ok, true)
  assert.equal(q.email, 'a@b.co')
  assert.equal(q.recordId, '')
  assert.equal(q.photo, null)
  assert.equal(q.variant, 'chaudes')
  const f = quizAirtableFields({ ...q, inscriptionId: 'recINSINSINSINSIN', now: new Date('2026-12-22T10:00:00Z') })
  assert.equal(f[F.preoccupation], 'Regard fatigué / cernes')
  assert.equal(f[F.email], 'a@b.co')
  assert.deepEqual(f[F.inscription], ['recINSINSINSINSIN'])
  assert.equal(f[F.source], 'quiz')
  assert.equal(JSON.parse(f[F.json]).age, '45-54 ans')
})

test('save : ligne Inscriptions de l’URL si son email correspond, ligne Launch liée, puis photo', async () => {
  const calls = []
  const doFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null })
    if (url.endsWith('/recAAAAAAAAAAAAAA')) return { ok: true, json: async () => ({ id: 'recAAAAAAAAAAAAAA', fields: { Email: 'A@b.co ' } }) }
    return { ok: true, json: async () => ({ id: 'recLLLLLLLLLLLLLL' }) }
  }
  const q = parseQuizBody({ email: 'a@b.co', airtableRecordID: 'recAAAAAAAAAAAAAA', answers: FULL, photo: { type: 'image/jpeg', data: 'aGVsbG8=' } })
  const out = await saveQuiz(q, { fetch: doFetch, pat: 'p', baseId: 'appX', tableId: 'tblY', launchTableId: 'tblL' })
  assert.deepEqual(out, { recordId: 'recLLLLLLLLLLLLLL', inscriptionId: 'recAAAAAAAAAAAAAA', photo: true })
  assert.equal(calls[1].method, 'POST')
  assert.equal(calls[1].url, 'https://api.airtable.com/v0/appX/tblL')
  assert.deepEqual(calls[1].body.fields[F.inscription], ['recAAAAAAAAAAAAAA'])
  assert.equal(calls[2].url, `https://content.airtable.com/v0/appX/recLLLLLLLLLLLLLL/${F.photo}/uploadAttachment`)
})

test('save : email différent sur la ligne de l’URL → recherche, sinon création', async () => {
  const calls = []
  const doFetch = async (url, init = {}) => {
    calls.push({ url, method: init.method || 'GET' })
    if (url.endsWith('/recAAAAAAAAAAAAAA')) return { ok: true, json: async () => ({ id: 'recAAAAAAAAAAAAAA', fields: { Email: 'autre@x.fr' } }) }
    if (url.includes('filterByFormula')) return { ok: true, json: async () => ({ records: [] }) }
    if (url.endsWith('/tblY')) return { ok: true, json: async () => ({ id: 'recNEWNEWNEWNEWNE' }) }
    return { ok: true, json: async () => ({ id: 'recLLLLLLLLLLLLLL' }) }
  }
  const q = parseQuizBody({ email: 'a@b.co', airtableRecordID: 'recAAAAAAAAAAAAAA', answers: FULL })
  const out = await saveQuiz(q, { fetch: doFetch, pat: 'p', baseId: 'appX', tableId: 'tblY', launchTableId: 'tblL' })
  assert.equal(out.inscriptionId, 'recNEWNEWNEWNEWNE')
  assert.equal(out.recordId, 'recLLLLLLLLLLLLLL')
  assert.deepEqual(calls.map((c) => c.method), ['GET', 'GET', 'POST', 'POST'])
})

const FROIDES_FULL = {
  age: '45 à 54 ans', zone: 'Mon regard', probleme: 'Cernes', depuis: 'Depuis 1 ou 2 ans',
  vf1: 'Faux', vf2: 'Vrai', vf3: 'Faux', vf4: 'Vrai', vf5: 'Faux', vf6: 'Vrai',
  essais: ['Crèmes anti-âge'], resultat: "Je n'ai vu aucune différence",
  habitude: ['Je fume, je bois à la paille ou je vapote'], test_miroir: 'Rien de particulier',
  peau_epaisseur: 'Normale', peau_reaction: 'Rien de particulier',
  connais: "J'ai vu des vidéos", envie: 'Retrouver confiance en moi', temps: '10 minutes',
}

test('froides v2 : 32 écrans dont 15 questions, 6 vrai/faux, enseignement', async () => {
  const { QUIZ_FROIDES, PROBLEMES_FROIDES, resolve, isQuestion } = await import('./janvier-quiz.js')
  assert.equal(QUIZ_FROIDES.length, 32)
  assert.equal(QUIZ_FROIDES.filter(isQuestion).length, 15)
  assert.equal(QUIZ_FROIDES.filter((s) => s.type === 'tf').length, 6)
  assert.deepEqual(QUIZ_FROIDES.filter(isQuestion).slice(0, 4).map((s) => s.id), ['age', 'zone', 'probleme', 'depuis'])
  const pb = QUIZ_FROIDES.find((s) => s.id === 'probleme')
  assert.equal(resolve(pb.title, { zone: 'Mes joues' }), "Sur tes joues, qu'est-ce qui te gêne le plus ?")
  assert.equal(preoccupationFor('Mon front', 'Rides au-dessus du sourcil', PROBLEMES_FROIDES), "Rides d'expression")
  const e7 = QUIZ_FROIDES.find((s) => s.id === 'e7')
  assert.equal(e7.body, undefined)
  assert.match(e7.lead, /jusqu'au muscle/)
  const e10 = QUIZ_FROIDES.find((s) => s.id === 'e10')
  assert.match(resolve(e10.body, { zone: 'Mon ovale' }), /pour ton ovale\./)
})

test('froides v2 : vrai/faux requis, score envoyé, test miroir', async () => {
  const { vfBand } = await import('./janvier-quiz.js')
  const { vf3, ...sansVf3 } = FROIDES_FULL
  assert.deepEqual(parseQuizBody({ segment: 'froides', email: 'a@b.co', answers: sansVf3 }).missing, ['vf3'])
  const q = parseQuizBody({ segment: 'froides', email: 'a@b.co', answers: FROIDES_FULL })
  assert.equal(q.ok, true)
  assert.equal(q.answers.vf_score, 5) // vf2 faux
  assert.equal(q.answers.test_miroir, 'Rien de particulier')
  assert.equal(vfBand(5).title, 'Impressionnant.')
  assert.equal(vfBand(2).title, "Tu n'es pas la seule.")
  const f = quizAirtableFields({ ...q })
  assert.equal(f[F.preoccupation], 'Regard fatigué / cernes')
  assert.equal(f[F.segment], 'froides')
  assert.equal(f[F.score], 5)
  assert.match(f[F.reponses], /Score vrai ou faux\n→ 5\/6/)
  assert.match(f[F.reponses], /pénètre en profondeur pour repulper ma peau\. »\n→ Vrai ✗ \(c'est faux\)/)
})

test('zones et problématiques identiques dans les deux quiz, codes utilisés seulement', async () => {
  const { QUIZ_CHAUDES, QUIZ_FROIDES, PROBLEMES_FROIDES } = await import('./janvier-quiz.js')
  const pick = (q, id) => q.find((s) => s.id === id)
  assert.equal(pick(QUIZ_CHAUDES, 'zone'), pick(QUIZ_FROIDES, 'zone'))
  assert.equal(pick(QUIZ_CHAUDES, 'probleme'), pick(QUIZ_FROIDES, 'probleme'))
  const all = Object.values(PROBLEMES_FROIDES).flat().map(([l]) => l)
  assert.equal(all.length, 22)
  for (const gone of ['Rides verticales du front', 'Bourrelet au-dessus des sourcils', 'Plis verticaux de la joue', 'Relâchement du visage global']) assert.ok(!all.includes(gone), gone)
})

test('chaque zone et chaque problème a son schéma, et le fichier existe', async () => {
  const { SCHEMAS, ZONES, PROBLEMES } = await import('./janvier-quiz.js')
  const { existsSync } = await import('node:fs')
  const labels = [...ZONES, ...Object.values(PROBLEMES).flat().map(([l]) => l)]
  assert.equal(labels.length, 28)
  for (const l of labels) {
    assert.ok(SCHEMAS[l], `schéma manquant : ${l}`)
    assert.ok(existsSync(new URL(`../../public${SCHEMAS[l]}`, import.meta.url)), `fichier manquant : ${SCHEMAS[l]}`)
  }
})

test('suivi des visites : validation, ligne horodatée Paris, anti-doublon 10 min, PATCH Airtable', async () => {
  const { parseVisitBody, appendVisit, trackVisit } = await import('../../lib/janvier-quiz-server.js')
  assert.equal(parseVisitBody({ recordId: '%AIRTABLERECORDID%', page: 'quizz-de-noel-c' }).ok, false)
  assert.equal(parseVisitBody({ recordId: 'recczKVfjRngoVeBr', page: 'autre' }).ok, false)
  assert.deepEqual(parseVisitBody({ recordId: 'recczKVfjRngoVeBr', page: 'quizz-de-noel-f' }), { ok: true, recordId: 'recczKVfjRngoVeBr', page: 'quizz-de-noel-f' })
  const t = new Date('2026-12-21T17:45:00Z')
  const one = appendVisit('', 'quizz-de-noel-c', t)
  assert.equal(one, '21/12/2026 18:45 · quizz-de-noel-c')
  assert.equal(appendVisit(one, 'quizz-de-noel-c', new Date('2026-12-21T17:50:00Z')), null)
  assert.equal(appendVisit(one, 'quizz-de-noel-f', new Date('2026-12-21T17:50:00Z')).split('\n').length, 2)
  assert.equal(appendVisit(one, 'quizz-de-noel-c', new Date('2026-12-21T18:00:00Z')).split('\n').length, 2)
  const calls = []
  const fetch = async (url, init = {}) => {
    calls.push({ url, init })
    return { ok: true, json: async () => (init.method === 'PATCH' ? {} : { id: 'recczKVfjRngoVeBr', fields: { visitedXmasQuizzPage: one } }) }
  }
  await trackVisit({ recordId: 'recczKVfjRngoVeBr', page: 'quizz-de-noel-f' }, { fetch, pat: 'x', baseId: 'appX', tableId: 'tblY', now: new Date('2026-12-22T09:00:00Z') })
  assert.equal(calls.length, 2)
  assert.equal(calls[1].init.method, 'PATCH')
  assert.equal(JSON.parse(calls[1].init.body).fields.visitedXmasQuizzPage, `${one}\n22/12/2026 10:00 · quizz-de-noel-f`)
})

test('habitudes (froides) : multi, 3 max, « Aucune » exclusive', async () => {
  const { QUIZ_FROIDES } = await import('./janvier-quiz.js')
  const h = QUIZ_FROIDES.find((s) => s.id === 'habitude')
  assert.equal(h.type, 'multi')
  assert.equal(QUIZ_FROIDES.some((s) => s.id === 'tensions'), false)
  let v = []
  for (const o of h.options.slice(0, 5)) v = toggleMulti(v, o, h.exclusive, h.max)
  assert.equal(v.length, 3)
  assert.deepEqual(toggleMulti(v, h.exclusive, h.exclusive, h.max), [h.exclusive])
  const { answers } = sanitizeAnswers({ habitude: h.options.slice(0, 5) }, QUIZ_FROIDES)
  assert.equal(answers.habitude.length, 3)
})

test('chaque question des deux quiz a sa ligne « pourquoi »', async () => {
  const { QUIZ_CHAUDES, QUIZ_FROIDES } = await import('./janvier-quiz.js')
  const q = (s) => ['single', 'multi', 'text', 'photo'].includes(s.type)
  for (const s of [...QUIZ_CHAUDES, ...QUIZ_FROIDES].filter(q)) assert.ok(s.why, s.id)
})
