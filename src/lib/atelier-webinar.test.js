import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  nextStudioWebinarYmd,
  studioWebinarName,
} from '../../lib/atelier-webinar.js'

/** Instant UTC qui tombe un jour donné à midi Paris (approx). */
function atParisNoon(ymd) {
  return new Date(`${ymd}T12:00:00+02:00`)
}

describe('studioWebinarName', () => {
  it('mercredi 21/10 → mardi suivant 27/10 (mardi courant déjà passé)', () => {
    const now = atParisNoon('2026-10-21')
    assert.equal(nextStudioWebinarYmd(now), '2026-10-27')
    assert.equal(studioWebinarName(now), 'YOGYFACE - STUDIO - 27/10/2026')
  })

  it('mardi 27/10 → ce mardi-là', () => {
    const now = atParisNoon('2026-10-27')
    assert.equal(studioWebinarName(now), 'YOGYFACE - STUDIO - 27/10/2026')
  })

  it('lundi 26/10 → mardi 27/10', () => {
    assert.equal(studioWebinarName(atParisNoon('2026-10-26')), 'YOGYFACE - STUDIO - 27/10/2026')
  })

  it('jeudi 22/10 → mardi 27/10', () => {
    assert.equal(studioWebinarName(atParisNoon('2026-10-22')), 'YOGYFACE - STUDIO - 27/10/2026')
  })

  it('jeudi 24/12 → mercredi 30/12 (live décalé)', () => {
    const now = new Date('2026-12-24T12:00:00+01:00')
    assert.equal(nextStudioWebinarYmd(now), '2026-12-30')
    assert.equal(studioWebinarName(now), 'YOGYFACE - STUDIO - 30/12/2026')
  })

  it('mardi 29/12 → mercredi 30/12', () => {
    assert.equal(
      studioWebinarName(new Date('2026-12-29T12:00:00+01:00')),
      'YOGYFACE - STUDIO - 30/12/2026',
    )
  })

  it('mercredi 30/12 → encore le 30 (jour J, toute la journée)', () => {
    assert.equal(
      studioWebinarName(new Date('2026-12-30T21:00:00+01:00')),
      'YOGYFACE - STUDIO - 30/12/2026',
    )
  })

  it('jeudi 31/12 → mardi 05/01 (retour aux mardis)', () => {
    assert.equal(
      studioWebinarName(new Date('2026-12-31T12:00:00+01:00')),
      'YOGYFACE - STUDIO - 05/01/2027',
    )
  })
})
