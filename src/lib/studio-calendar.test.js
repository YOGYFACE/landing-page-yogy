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
  it('vendredi 1/01 → mardi 5 janvier', () => {
    const now = new Date('2027-01-01T12:00:00+01:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2027-01-05')
    assert.equal(liveLabel(now), 'Mardi 5 janvier à 20h')
    assert.equal(nextStudioCalendarEvent(now).startLocal, '20270105T200000')
  })

  it('mardi 5/01 19h → ce soir-là', () => {
    const now = new Date('2027-01-05T19:00:00+01:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2027-01-05')
    assert.equal(liveLabel(now), 'Mardi 5 janvier à 20h')
  })

  it('mardi 5/01 20h → mardi 12 janvier', () => {
    const now = new Date('2027-01-05T20:00:00+01:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2027-01-12')
    assert.equal(liveLabel(now), 'Mardi 12 janvier à 20h')
  })

  it('octobre : toujours le mardi', () => {
    const now = new Date('2026-10-22T12:00:00+02:00')
    assert.equal(nextStudioLiveParts(now).ymd, '2026-10-27')
  })
})
