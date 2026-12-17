import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { maskEmail, opsEvent, opsReset, opsSnapshot, opsSubscribe } from '../../lib/ops-log.js'

describe('ops log', () => {
  it('masque l’e-mail', () => {
    assert.equal(maskEmail('Ada@Yogy.FR'), 'a***@yogy.fr')
    assert.equal(maskEmail('pas-un-mail'), '')
  })

  it('garde le dernier événement et prévient les abonnés', () => {
    opsReset()
    const seen = []
    const stop = opsSubscribe((event) => seen.push(event.id))
    const event = opsEvent({ channel: 'airtable', ok: false, title: 'Refus', detail: 'a***@yogy.fr' })
    assert.equal(opsSnapshot()[0].title, 'Refus')
    assert.equal(opsSnapshot()[0].ok, false)
    assert.deepEqual(seen, [event.id])
    stop()
    opsReset()
  })
})
