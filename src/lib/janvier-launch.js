/**
 * Launch de janvier 2027 (Noël → Nouvel An). Pages non listées :
 *   /quizz-de-noel-c|f    LP chaudes / froides : liste VIP + tirage au sort, quiz dans la page
 *   /studio-janvier       vente STUDIO 28 déc 9h → 5 jan 23h59 (Paris)
 *   /studio-janvier-lives upsell lives 1 clic après la formule 199 €
 *
 * Sans dépendance React / Stripe : importé par le serveur et par les tests Node.
 */

/** Ouverture de la vente : lundi 28 déc 2026, 9h00 à Paris (UTC+1). */
export const JANV_SALES_START = Date.parse('2026-12-28T08:00:00Z')
/** Fermeture : mardi 5 jan 2027, 23h59:59 à Paris. */
export const JANV_SALES_END = Date.parse('2027-01-05T22:59:59Z')
/** Les vidéos du tirage au sort partent le dimanche 27 déc au matin. */
export const JANV_DRAW_DATE_LABEL = 'dimanche 27 décembre'
/** 40 gagnantes reçoivent leur vidéo perso ; les autres reçoivent une routine. */
export const JANV_DRAW_WINNERS = 40
/** Tirage au sort : dimanche 27 déc 2026, 9h00 à Paris (compte à rebours des LP du quiz). */
export const JANV_DRAW_AT = Date.parse('2026-12-27T08:00:00Z')

/**
 * Quiz Custom One du nouveau funnel. Lien à venir : on le pose ici (ou en
 * VITE_JANV_QUIZ_URL sur Railway) dès qu'il existe. Vide = le bouton affiche
 * « bientôt » au lieu d'un lien cassé.
 */
export const JANV_QUIZ_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_JANV_QUIZ_URL) || ''

/** Tags ActiveCampaign posés par /api/janvier/vip (créés s'ils n'existent pas). */
export const JANV_VIP_TAG = '[janv27] liste VIP'
export const JANV_VIP_SOURCES = {
  quiz: '[janv27] VIP via quiz',
  '1clic': '[janv27] VIP 1 clic',
}

/** Prix en centimes. Le serveur reste la source de vérité (stripe-offers.js). */
export const JANV_PRICES = {
  // Plusieurs fois (Marin, 20 déc) : 6× max sur 299 €, 5× max sur 199 €.
  complet: { onceCents: 29900, monthlyCents: 4983, months: 6, compareAtCents: 35900 },
  solo: { onceCents: 19900, monthlyCents: 3980, months: 5 },
}

/** Packs de lives proposés en 1 clic après la formule 199 €. */
export const JANV_LIVES_PACKS = [
  { id: 'lives-3', lives: 3, amountCents: 4000 },
  { id: 'lives-6', lives: 6, amountCents: 6000 },
  { id: 'lives-12', lives: 12, amountCents: 8000, best: true },
]

export function livesPack(id) {
  return JANV_LIVES_PACKS.find((p) => p.id === id) || null
}

/**
 * Phase de la vente à l'instant `now`.
 * @returns {'avant' | 'ouverte' | 'fermee'}
 */
export function janvSalesPhase(now = Date.now()) {
  if (now < JANV_SALES_START) return 'avant'
  if (now > JANV_SALES_END) return 'fermee'
  return 'ouverte'
}

/** Checkout autorisé ? `forceOpen` = recette avant le 28 (env serveur). */
export function janvCheckoutAllowed(now = Date.now(), { forceOpen = false } = {}) {
  return forceOpen || janvSalesPhase(now) === 'ouverte'
}

/** Montant en euros à la française : 29900 → « 299 », 1990 → « 19,90 ». */
export function eurosFr(cents) {
  const n = cents / 100
  return n.toLocaleString('fr-FR', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })
}

/** URL du quiz avec email / prénom de l'email AC (tags non remplacés ignorés). */
export function janvQuizHref(base, { email = '', prenom = '' } = {}) {
  if (!base) return ''
  const u = new URL(base)
  if (email) u.searchParams.set('email', email)
  if (prenom) u.searchParams.set('prenom', prenom)
  u.searchParams.set('utm_source', 'email')
  u.searchParams.set('utm_campaign', 'janv27-vip')
  return u.toString()
}
