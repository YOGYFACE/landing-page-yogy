import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  activeEnrollmentIds,
  atelierAcContact,
  atelierFirstName,
  pushAtelierAc,
  syncAtelierAc,
} from '../../lib/ac-atelier.js'

describe('atelier AC', () => {
  it('met le prénom comme Make : première lettre seule', () => {
    assert.equal(atelierFirstName('MARIE'), 'Marie')
    assert.equal(atelierFirstName('—'), '')
  })

  it('mappe la branche téléphone valide, sans champs vides', () => {
    const contact = atelierAcContact({
      Email: ' Ada@Yogy.FR ',
      Prénom: 'ADA',
      Phone: '+33601020304',
      Country: 'FR',
      placement: 'ig',
      campaign_id: '120',
      utm_content: 'video',
      ad_name: 'ad',
      formName: 'atelier-gratuit',
    })
    assert.equal(contact.email, 'ada@yogy.fr')
    assert.equal(contact.firstName, 'Ada')
    const byId = Object.fromEntries(contact.fieldValues.map((row) => [row.field, row.value]))
    assert.equal(byId['7'], 'ig')
    assert.equal(byId['8'], 'paid')
    assert.equal(byId['9'], '120')
    assert.equal(byId['22'], 'ig')
    assert.equal(byId['32'], 'atelier-gratuit')
    assert.equal(byId['18'], 'ad')
    assert.equal(byId['19'], undefined)
  })

  it('retire le tag 66 puis le repose, sans supprimer le contact', async () => {
    const calls = []
    const fetch = async (url, init) => {
      calls.push({ url, method: init.method, body: init.body })
      if (url.endsWith('/contact/sync')) {
        return { ok: true, status: 200, json: async () => ({ contact: { id: '9' } }) }
      }
      if (url.endsWith('/contacts/9/contactTags')) {
        return { ok: true, status: 200, json: async () => ({ contactTags: [{ id: '44', tag: '66' }] }) }
      }
      return { ok: true, status: 201, json: async () => ({}) }
    }
    const out = await syncAtelierAc(
      { Email: 'a@b.co', Prénom: 'Léa' },
      { fetch, baseUrl: 'https://ac.example', apiKey: 'secret', automationId: null },
    )
    assert.equal(out.id, '9')
    assert.deepEqual(calls.map((c) => `${c.method} ${c.url}`), [
      'POST https://ac.example/api/3/contact/sync',
      'GET https://ac.example/api/3/contacts/9/contactTags',
      'DELETE https://ac.example/api/3/contactTags/44',
      'POST https://ac.example/api/3/contactTags',
    ])
    const tag = JSON.parse(calls[3].body)
    assert.deepEqual(tag, { contactTag: { contact: '9', tag: '66' } })
  })

  it('sort le lead encore dans le webinaire, pas celle qui l’a déjà fini', () => {
    const rows = [
      { id: '15', automation: '5', status: '1' },
      { id: '16', automation: '5', status: '2' },
      { id: '17', automation: '9', status: '1' },
    ]
    assert.deepEqual(activeEnrollmentIds(rows, '5'), ['15'])
  })

  it('sort de l’automation 30 avant de reposer le tag', async () => {
    const calls = []
    const fetch = async (url, init) => {
      calls.push(`${init.method} ${url}`)
      if (url.endsWith('/contact/sync')) {
        return { ok: true, status: 200, json: async () => ({ contact: { id: '9' } }) }
      }
      if (url.endsWith('/contactAutomations')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ contactAutomations: [{ id: '15', automation: '5', status: '1' }] }),
        }
      }
      if (url.includes('/contactTags/')) {
        return { ok: true, status: 200, json: async () => ({}) }
      }
      if (url.endsWith('/contactTags')) {
        return { ok: true, status: 200, json: async () => ({ contactTags: [{ id: '44', tag: '66' }] }) }
      }
      return { ok: true, status: 201, json: async () => ({}) }
    }
    await syncAtelierAc(
      { Email: 'a@b.co' },
      { fetch, baseUrl: 'https://ac.example', apiKey: 'secret', automationId: '5' },
    )
    assert.deepEqual(calls, [
      'POST https://ac.example/api/3/contact/sync',
      'GET https://ac.example/api/3/contacts/9/contactAutomations',
      'DELETE https://ac.example/api/3/contactAutomations/15',
      'GET https://ac.example/api/3/contacts/9/contactTags',
      'DELETE https://ac.example/api/3/contactTags/44',
      'POST https://ac.example/api/3/contactTags',
    ])
  })

  it('sort par défaut de l’automation 30, sans chercher le nom', async () => {
    const deleted = []
    const fetch = async (url, init) => {
      if (url.endsWith('/contact/sync')) {
        return { ok: true, status: 200, json: async () => ({ contact: { id: '9' } }) }
      }
      if (url.endsWith('/contactAutomations')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ contactAutomations: [{ id: '15', automation: '30', status: '1' }] }),
        }
      }
      if (init.method === 'DELETE' && url.includes('/contactAutomations/')) deleted.push(url)
      if (url.endsWith('/contactTags')) {
        return { ok: true, status: 200, json: async () => ({ contactTags: [] }) }
      }
      return { ok: true, status: 201, json: async () => ({}) }
    }
    await syncAtelierAc(
      { Email: 'a@b.co' },
      { fetch, baseUrl: 'https://ac.example', apiKey: 'secret' },
    )
    assert.deepEqual(deleted, ['https://ac.example/api/3/contactAutomations/15'])
  })

  it('relance après un 503, pas après un 400', async () => {
    let hits = 0
    const waits = []
    const fetch = async (url) => {
      if (!url.endsWith('/contact/sync')) {
        return { ok: true, status: 200, json: async () => ({ contactTags: [], contactAutomations: [] }) }
      }
      hits += 1
      if (hits === 1) return { ok: false, status: 503, text: async () => '' }
      return { ok: true, status: 200, json: async () => ({ contact: { id: '9' } }) }
    }
    const opts = {
      fetch,
      baseUrl: 'https://ac.example',
      apiKey: 'secret',
      automationId: null,
      delays: [5],
      attempts: 2,
      sleep: async (ms) => { waits.push(ms) },
    }
    const out = await pushAtelierAc({ Email: 'a@b.co' }, opts)
    assert.equal(out.id, '9')
    assert.deepEqual(waits, [5])

    const denied = await pushAtelierAc({ Email: 'a@b.co' }, {
      ...opts,
      delays: [5],
      attempts: 3,
      fetch: async () => ({ ok: false, status: 400, text: async () => '' }),
    })
    assert.equal(denied.error, true)
    assert.deepEqual(waits, [5])
  })
})
