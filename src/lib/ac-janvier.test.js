import test from 'node:test'
import assert from 'node:assert/strict'
import { syncJanvierVip } from '../../lib/ac-janvier.js'

function fakeAc({ existingTags = [] } = {}) {
  const calls = []
  let nextTag = 900
  const doFetch = async (url, init = {}) => {
    const path = url.split('/api/3/')[1]
    const body = init.body ? JSON.parse(init.body) : null
    calls.push({ method: init.method, path, body })
    const ok = (json) => ({ ok: true, status: 200, json: async () => json })
    if (path === 'contact/sync') return ok({ contact: { id: '42' } })
    if (path.startsWith('tags?search=')) {
      const q = decodeURIComponent(path.split('search=')[1].split('&')[0])
      return ok({ tags: existingTags.filter((t) => t.tag.includes(q)) })
    }
    if (path === 'tags') return ok({ tag: { id: String(nextTag++) } })
    if (path === 'contactTags') return ok({ contactTag: { id: '1' } })
    return { ok: false, status: 404, json: async () => ({}) }
  }
  return { calls, doFetch }
}

test('VIP 1 clic : upsert + tag liste + tag source, sans toucher aux listes', async () => {
  const { calls, doFetch } = fakeAc({ existingTags: [{ id: '7', tag: '[janv27] liste VIP' }] })
  const out = await syncJanvierVip(
    { email: ' Lea@Mail.FR ', prenom: 'léa', source: '1clic' },
    { fetch: doFetch, baseUrl: 'https://x.api-us1.com', apiKey: 'k', cache: new Map() },
  )
  assert.equal(out.id, '42')
  assert.deepEqual(calls[0].body, { contact: { email: 'lea@mail.fr', firstName: 'Léa' } })
  const tagged = calls.filter((c) => c.path === 'contactTags').map((c) => c.body.contactTag.tag)
  assert.deepEqual(tagged, ['7', '900'])
  assert.ok(!calls.some((c) => c.path.startsWith('contactLists')))
})

test('sans clé AC : no-op', async () => {
  const out = await syncJanvierVip({ email: 'a@b.co' }, { baseUrl: '', apiKey: '' })
  assert.deepEqual(out, { skipped: true })
})
