import test from 'node:test'
import assert from 'node:assert/strict'
import {
  JANV_PRICES,
  JANV_SALES_END,
  JANV_SALES_START,
  eurosFr,
  janvCheckoutAllowed,
  janvQuizHref,
  janvSalesPhase,
  livesPack,
} from './janvier-launch.js'
import {
  PLANS,
  planFormuleMeta,
  purchaseValue,
  resolveUpsellOffer,
  shouldShowUpsell,
  upsellPathFor,
  upsellStripeMeta,
} from './stripe-offers.js'

test('fenêtre de vente : 28 déc 9h → 5 jan 23h59, heure de Paris', () => {
  assert.equal(janvSalesPhase(Date.parse('2026-12-28T07:59:59Z')), 'avant')
  assert.equal(janvSalesPhase(Date.parse('2026-12-28T08:00:00Z')), 'ouverte')
  assert.equal(janvSalesPhase(Date.parse('2027-01-05T22:59:00Z')), 'ouverte')
  assert.equal(janvSalesPhase(Date.parse('2027-01-05T23:00:00Z')), 'fermee')
  assert.equal(janvCheckoutAllowed(JANV_SALES_START - 1), false)
  assert.equal(janvCheckoutAllowed(JANV_SALES_START - 1, { forceOpen: true }), true)
  assert.equal(janvCheckoutAllowed(JANV_SALES_END + 1), false)
})

test('plusieurs fois : 6× max sur 299 €, 5× max sur 199 €', () => {
  assert.equal(PLANS['janv-complet-6x'].months, 6)
  assert.equal(PLANS['janv-solo-5x'].months, 5)
  assert.equal(purchaseValue('janv-solo-5x'), 199)
  assert.equal(purchaseValue('janv-solo-once'), 199)
  assert.equal(purchaseValue('janv-complet-once'), 299)
  assert.ok(Math.abs(purchaseValue('janv-complet-6x') - 299) < 1)
  assert.equal(JANV_PRICES.complet.compareAtCents, 35900)
})

test('metadata formule : 12 h et garantie seulement en complet', () => {
  assert.deepEqual(planFormuleMeta('janv-complet-6x'), {
    campaign: 'janv27', formule: 'complet', coaching_hours: '12', garantie: 'oui',
  })
  assert.equal(planFormuleMeta('janv-solo-once').coaching_hours, '0')
  assert.deepEqual(planFormuleMeta('studio-once'), {})
})

test('upsell lives seulement après la formule 199 €', () => {
  assert.equal(shouldShowUpsell('janv-solo-once'), true)
  assert.equal(shouldShowUpsell('janv-solo-5x'), true)
  assert.equal(shouldShowUpsell('janv-complet-once'), false)
  assert.equal(upsellPathFor('janv-solo-once'), '/studio-janvier-lives')
  assert.equal(upsellPathFor('studio-once'), '/vente-upsell')
})

test('pack de lives : montant serveur, 12 par défaut, metadata app', () => {
  assert.equal(livesPack('lives-3').amountCents, 4000)
  const def = resolveUpsellOffer('janv-solo-once', 'inconnu')
  assert.equal(def.packId, 'lives-12')
  assert.equal(def.amountCents, 8000)
  const meta = upsellStripeMeta({ parentSessionId: 'cs_x', plan: 'janv-solo-once', packId: 'lives-6', origEmail: 'A@B.CO' })
  assert.equal(meta.product_kind, 'lives_pack')
  assert.equal(meta.coaching_hours, '6')
  assert.equal(meta.amount_cents, '6000')
  assert.equal(meta.orig_email, 'a@b.co')
  assert.equal(resolveUpsellOffer().variant, 'guide')
})

test('format euros et lien quiz', () => {
  assert.equal(eurosFr(29900), '299')
  assert.equal(eurosFr(4983), '49,83')
  assert.equal(janvQuizHref('', {}), '')
  const href = janvQuizHref('https://quiz.example/q?x=1', { email: 'a@b.co', prenom: 'Léa' })
  assert.match(href, /email=a%40b\.co/)
  assert.match(href, /utm_campaign=janv27-vip/)
})
