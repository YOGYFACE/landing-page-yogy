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

  it('vendredi 1/01 → mardi 05/01', () => {
    const now = new Date('2027-01-01T12:00:00+01:00')
    assert.equal(nextStudioWebinarYmd(now), '2027-01-05')
    assert.equal(studioWebinarName(now), 'YOGYFACE - STUDIO - 05/01/2027')
  })

  it('mardi 5/01 21h → encore ce mardi (lien Airtable toute la journée)', () => {
    assert.equal(
      studioWebinarName(new Date('2027-01-05T21:00:00+01:00')),
      'YOGYFACE - STUDIO - 05/01/2027',
    )
  })

  it('mercredi 6/01 → mardi 12/01', () => {
    assert.equal(
      studioWebinarName(new Date('2027-01-06T12:00:00+01:00')),
      'YOGYFACE - STUDIO - 12/01/2027',
    )
  })
})
