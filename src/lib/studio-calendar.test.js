import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { nextStudioLiveParts, nextStudioCalendarEvent } from './studio-calendar.js'

/** Même format que nextTuesdayLiveLabel, sans importer funnel.js (deps Vite). */
function liveLabel(now) {
  const { target } = nextStudioLiveParts(now)
  const date = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(target)
  return `${date.charAt(0).toUpperCase()}${date.slice(1)} à 20h`
}

describe('nextStudioLiveParts', () => {
  it('jeudi 24/12 → mercredi 30/12', () => {
    const now = new Date('2026-12-24T12:00:00+01:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2026-12-30')
    assert.equal(liveLabel(now), 'Mercredi 30 décembre à 20h')
    assert.equal(nextStudioCalendarEvent(now).startLocal, '20261230T200000')
  })

  it('mardi 29/12 21h → encore mercredi 30/12', () => {
    const now = new Date('2026-12-29T21:00:00+01:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2026-12-30')
  })

  it('mercredi 30/12 19h → ce soir-là', () => {
    const now = new Date('2026-12-30T19:00:00+01:00')
    assert.equal(liveLabel(now), 'Mercredi 30 décembre à 20h')
  })

  it('mercredi 30/12 20h → mardi 5 janvier', () => {
    const now = new Date('2026-12-30T20:00:00+01:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2027-01-05')
    assert.equal(liveLabel(now), 'Mardi 5 janvier à 20h')
  })

  it('octobre : toujours le mardi', () => {
    const now = new Date('2026-10-22T12:00:00+02:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2026-10-27')
  })
})
