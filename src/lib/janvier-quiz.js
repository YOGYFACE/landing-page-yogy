/**
 * Quiz du tirage de Noël (launch janvier 2027), sur /vip-janvier.
 * Variante « chaudes » validée par Marin le 21/12 (spec :
 * project-files emails-noel-janvier-2027/quiz-lp/quiz-chaudes.md).
 * But : construire une routine perso et donner à Laury la matière de ses retours.
 *
 * Sans dépendance React : importé par le serveur (validation) et les tests.
 */

export const ZONES = [
  'Front',
  'Regard',
  'Joues et pommettes',
  'Bouche et lèvres',
  'Ovale et mâchoire',
  'Cou',
]

/** Problèmes par zone → valeur Préoccupation1 d'Airtable (champs ZONE_* des emails). */
export const PROBLEMES = {
  Front: [
    ['Rides horizontales', "Rides d'expression"],
    ['Ride du lion entre les sourcils', "Rides d'expression"],
    ['Front crispé, tendu', "Rides d'expression"],
  ],
  Regard: [
    ['Paupières tombantes', 'Paupières tombantes'],
    ['Cernes ou poches', 'Regard fatigué / cernes'],
    ["Pattes d'oie", "Rides d'expression"],
    ['Regard fatigué', 'Regard fatigué / cernes'],
  ],
  'Joues et pommettes': [
    ['Sillons nasogéniens', 'Sillons nasogéniens'],
    ['Joues qui se creusent ou descendent', "Relâchement de l'ovale"],
    ["Teint terne, manque d'éclat", 'Regard fatigué / cernes'],
  ],
  'Bouche et lèvres': [
    ['Ridules autour de la bouche', "Rides d'expression"],
    ["Lèvres qui s'affinent", "Lèvres qui s'affinent"],
    ['Coins de la bouche qui tombent', 'Sillons nasogéniens'],
  ],
  'Ovale et mâchoire': [
    ['Bajoues', "Relâchement de l'ovale"],
    ['Ovale qui se relâche', "Relâchement de l'ovale"],
    ['Mâchoire crispée', "Rides d'expression"],
  ],
  Cou: [
    ['Double menton', 'Double menton'],
    ['Cou qui se relâche', 'Double menton'],
    ['Rides du cou', 'Double menton'],
  ],
}

export const NO_ZONE2 = "Non, c'est tout"

/**
 * Écrans de la variante chaudes. type : single | multi | text | photo.
 * `when(answers)` : écran affiché seulement si vrai. `exclusive` : choix qui
 * décoche les autres (« Aucune »). `options` peut être une fonction des réponses.
 */
export const QUIZ_CHAUDES = [
  { id: 'zone', type: 'single', title: 'Quelle zone veux-tu travailler en priorité ?', options: ZONES },
  {
    id: 'probleme',
    type: 'single',
    title: "Qu'est-ce qui te gêne le plus sur cette zone ?",
    options: (a) => (PROBLEMES[a.zone] || []).map(([label]) => label),
  },
  {
    id: 'zone2',
    type: 'single',
    title: 'Et une deuxième zone, si tu en as une ?',
    options: (a) => [...ZONES.filter((z) => z !== a.zone), NO_ZONE2],
  },
  {
    id: 'probleme2',
    type: 'single',
    title: (a) => `Et sur ${zoneLabel(a.zone2)}, qu'est-ce qui te gêne le plus ?`,
    when: (a) => !!a.zone2 && a.zone2 !== NO_ZONE2,
    options: (a) => (PROBLEMES[a.zone2] || []).map(([label]) => label),
  },
  {
    id: 'age',
    type: 'single',
    title: 'Tu as quel âge ?',
    options: ['Moins de 35 ans', '35-44 ans', '45-54 ans', '55-64 ans', '65 ans et plus'],
  },
  {
    id: 'peau_epaisseur',
    type: 'single',
    title: 'Ta peau est plutôt…',
    options: [
      'Fine (on voit les petits vaisseaux, elle marque vite)',
      'Normale',
      'Épaisse (pores visibles, peu de ridules)',
    ],
  },
  {
    id: 'temps',
    type: 'single',
    title: "Combien de temps peux-tu t'accorder par jour ?",
    options: ['5 minutes', '10 minutes', '15 à 20 minutes'],
  },
  {
    id: 'peau_reaction',
    type: 'single',
    title: 'Ta peau réagit-elle facilement ?',
    options: ['Rougeurs ou sensibilité', 'Plutôt sèche', 'Plutôt grasse ou mixte', 'Rien de particulier'],
  },
  {
    id: 'tensions',
    type: 'multi',
    title: 'Tu as des tensions au quotidien ?',
    hint: 'Plusieurs réponses possibles.',
    options: [
      'Je serre les mâchoires ou je grince des dents',
      'Je fronce les sourcils',
      'Maux de tête',
      'Nuque et épaules raides',
      'Aucune',
    ],
    exclusive: 'Aucune',
  },
  {
    id: 'habitudes',
    type: 'multi',
    title: 'Laquelle de ces habitudes te ressemble ?',
    hint: 'Plusieurs réponses possibles.',
    options: [
      'Je dors sur le côté ou sur le ventre',
      'Tête penchée sur mon téléphone',
      'Je plisse les yeux',
      "Je mâche d'un seul côté",
      'Je fume',
      'Aucune',
    ],
    exclusive: 'Aucune',
  },
  {
    id: 'moment',
    type: 'single',
    title: 'Quand ferais-tu ta routine ?',
    options: ['Le matin', 'Le soir', 'Les deux', 'Ça dépend des jours'],
  },
  {
    id: 'niveau',
    type: 'single',
    title: 'Où en es-tu avec le yoga du visage ?',
    options: ["J'ai juste vu ton atelier", "J'ai essayé quelques exercices", 'Je pratique déjà régulièrement'],
  },
  {
    id: 'precautions',
    type: 'multi',
    title: 'Une de ces situations te concerne ?',
    hint: 'Pour adapter ou retirer certains exercices, en toute sécurité.',
    options: [
      'Injections ou Botox depuis moins de 3 mois',
      'Opération du visage depuis moins de 6 mois',
      'Douleurs à la mâchoire',
      'Appareil dentaire ou gouttière',
      'Aucune',
    ],
    exclusive: 'Aucune',
  },
  {
    id: 'objectif',
    type: 'single',
    title: "Dans 3 mois, qu'aimerais-tu voir dans le miroir ?",
    options: [
      'Un visage plus reposé',
      'Des traits plus lisses',
      'Un ovale plus net',
      'Un regard plus ouvert',
      'Juste me sentir mieux avec moi-même',
    ],
  },
  {
    id: 'priorite_laury',
    type: 'text',
    optional: true,
    maxLength: 500,
    title: "Qu'est-ce que tu aimerais que je regarde en priorité sur ton visage ?",
    hint: 'Facultatif. Dis-le avec tes mots.',
  },
  {
    id: 'photo',
    type: 'photo',
    optional: true,
    title: 'Une photo de face (facultatif)',
    hint: 'Pour un retour encore plus précis : une photo de face, à la lumière du jour, sans maquillage si possible.',
  },
]

/* ── Variante « froides » (validée par Marin le 21/12, 11h56) ──────────────
 * Base : quiz Custom One « Ta lecture visage » (q-yf-01 à 08, mêmes libellés,
 * mêmes choix, même ordre, pour pouvoir renvoyer les réponses vers C1) + ajouts.
 */
export const ZONES_FROIDES = ['Mon front', 'Mon regard', 'Ma bouche', 'Mes joues', 'Mon ovale', 'Mon cou']

export const PROBLEMES_FROIDES = {
  'Mon front': [
    ['Rides horizontales du front', "Rides d'expression"],
    ['Rides au-dessus du sourcil', "Rides d'expression"],
    ['Rides verticales du front', "Rides d'expression"],
    ['Bourrelet au-dessus des sourcils', 'Paupières tombantes'],
  ],
  'Mon regard': [
    ['Ride du lion', "Rides d'expression"],
    ["Pattes d'oie", "Rides d'expression"],
    ['Paupières tombantes', 'Paupières tombantes'],
    ['Cernes', 'Regard fatigué / cernes'],
    ['Poches', 'Regard fatigué / cernes'],
    ['Rides sous les yeux', "Rides d'expression"],
  ],
  'Ma bouche': [
    ['Sillon nasogénien', 'Sillons nasogéniens'],
    ["Rides d'amertume", 'Sillons nasogéniens'],
    ['Rides du fumeur', "Rides d'expression"],
    ['Lèvres amincies', "Lèvres qui s'affinent"],
    ['Rides du menton', "Rides d'expression"],
  ],
  'Mes joues': [
    ['Joues creuses', "Relâchement de l'ovale"],
    ['Bajoues', "Relâchement de l'ovale"],
    ['Pommettes plates', "Relâchement de l'ovale"],
    ['Plis verticaux de la joue', "Rides d'expression"],
  ],
  'Mon ovale': [
    ['Double menton', 'Double menton'],
    ['Relâchement sous-mentonnier', 'Double menton'],
    ['Relâchement du visage global', "Relâchement de l'ovale"],
  ],
  'Mon cou': [
    ['Rides du cou', 'Double menton'],
    ['Cordes platysmales', 'Double menton'],
    ['Relâchement du cou', 'Double menton'],
    ['Rides du décolleté', 'Double menton'],
  ],
}

/** « Mon front » → « ton front » (titre de la sous-question). */
function tonZone(z) {
  const m = String(z || '').match(/^(Mon|Ma|Mes) (.+)$/)
  if (!m) return 'cette zone'
  return `${{ Mon: 'ton', Ma: 'ta', Mes: 'tes' }[m[1]]} ${m[2]}`
}

const byId = (id) => QUIZ_CHAUDES.find((s) => s.id === id)

export const QUIZ_FROIDES = [
  {
    id: 'age',
    type: 'single',
    title: 'Pour commencer, tu as quel âge ?',
    options: ['Moins de 35 ans', '35 à 44 ans', '45 à 54 ans', '55 ans et plus'],
  },
  {
    id: 'zone',
    type: 'single',
    title: 'Quand tu te regardes dans le miroir, quelle zone te gêne le plus ?',
    options: ZONES_FROIDES,
  },
  {
    id: 'probleme',
    type: 'single',
    title: (a) => `Sur ${tonZone(a.zone)}, qu'est-ce qui te gêne le plus ?`,
    options: (a) => (PROBLEMES_FROIDES[a.zone] || []).map(([label]) => label),
  },
  {
    id: 'depuis',
    type: 'single',
    title: 'Tu le remarques depuis quand ?',
    options: ['Depuis quelques mois', 'Depuis 1 ou 2 ans', 'Depuis 2 à 5 ans', 'Depuis plus de 5 ans'],
  },
  byId('peau_epaisseur'),
  byId('peau_reaction'),
  {
    id: 'essais',
    type: 'multi',
    title: "Qu'as-tu déjà essayé pour ton visage ?",
    hint: 'Coche tout ce qui te concerne.',
    options: [
      'Crèmes anti-âge',
      'Compléments ou collagène',
      'Yoga du visage',
      'Soins en institut ou Kobido',
      'Masque LED ou appareil',
      'Injections ou Botox',
      'Rien de particulier',
    ],
    exclusive: 'Rien de particulier',
  },
  {
    id: 'resultat',
    type: 'single',
    title: 'Et ça a donné quoi ?',
    options: [
      "Ça a marché un temps puis c'est revenu",
      "Je n'ai vu aucune différence",
      "Je n'ai pas tenu dans la durée",
      "Je n'ai encore rien commencé",
    ],
  },
  {
    id: 'habitude',
    type: 'single',
    title: 'Laquelle de ces habitudes te ressemble le plus ?',
    options: [
      'Je dors sur le côté ou sur le ventre',
      'Je fronce souvent les sourcils',
      'Je serre les mâchoires',
      "J'ai la tête penchée sur mon téléphone",
      'Je fume',
      'Je plisse les yeux (soleil ou vue)',
      'Je mâche toujours du même côté',
      'Je lève les sourcils pour me maquiller',
      'Je bois à la paille, je vapote ou je fais la moue',
      'Je porte une gouttière la nuit',
      'Aucune de ces habitudes',
    ],
  },
  byId('tensions'),
  {
    id: 'connais',
    type: 'single',
    title: 'Tu connais déjà le yoga du visage ?',
    options: ['Pas du tout, je découvre', "J'ai vu des vidéos", "J'ai déjà essayé un peu"],
  },
  {
    id: 'envie',
    type: 'single',
    title: "Au fond, qu'est-ce que tu veux vraiment ?",
    options: [
      'Créer une routine qui dure',
      'Me sentir belle sans artifice',
      'Être actrice de mon vieillissement',
      'Retrouver confiance en moi',
      'Comprendre ce qui se passe sous ma peau',
      'Devenir autonome dans ma pratique',
      'Ne plus avoir peur de vieillir',
    ],
  },
  {
    id: 'temps',
    type: 'single',
    title: "Combien de temps peux-tu t'accorder chaque jour ?",
    options: ['5 minutes', '10 minutes', '20 minutes ou plus', 'Je ne sais pas encore'],
  },
  { ...byId('priorite_laury'), id: 'priorite' },
  byId('photo'),
]

export const QUIZ_VARIANTS = { chaudes: QUIZ_CHAUDES, froides: QUIZ_FROIDES }

/** Table zone → problèmes → Préoccupation1, par variante. */
export const QUIZ_PROBLEMES = { chaudes: PROBLEMES, froides: PROBLEMES_FROIDES }

/** Textes de fin par variante. */
export const QUIZ_COPY = {
  chaudes: {
    contactTitle: "Où est-ce qu'on t'envoie ta routine ?",
  },
  froides: {
    contactTitle: "Où je t'envoie ta lecture visage ?",
  },
}

function zoneLabel(z) {
  const s = String(z || '')
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : 'cette zone'
}

/** Valeur résolue d'une propriété qui peut dépendre des réponses. */
export function resolve(value, answers) {
  return typeof value === 'function' ? value(answers || {}) : value
}

/** Écrans visibles pour ces réponses (probleme2 seulement si zone2 choisie). */
export function visibleSteps(steps, answers = {}) {
  return steps.filter((s) => !s.when || s.when(answers))
}

/** Bascule d'un choix multiple, avec le choix exclusif (« Aucune »). */
export function toggleMulti(current = [], option, exclusive) {
  const has = current.includes(option)
  if (has) return current.filter((o) => o !== option)
  if (option === exclusive) return [option]
  return [...current.filter((o) => o !== exclusive), option]
}

/** Une réponse permet-elle de passer à l'écran suivant ? */
export function stepAnswered(step, value, answers = {}) {
  if (step.optional) return true
  if (step.type === 'multi') return Array.isArray(value) && value.length > 0
  if (step.type === 'single') return resolve(step.options, answers).includes(value)
  return !!String(value || '').trim()
}

/** Préoccupation1 Airtable déduite de la zone + problème. */
export function preoccupationFor(zone, probleme, table = PROBLEMES) {
  const hit = (table[zone] || []).find(([label]) => label === probleme)
  return hit ? hit[1] : ''
}

/**
 * Nettoie les réponses reçues par le serveur : ne garde que les écrans visibles
 * et les choix connus. Renvoie { answers, missing }.
 */
export function sanitizeAnswers(raw = {}, steps = QUIZ_CHAUDES) {
  const answers = {}
  const missing = []
  // Deux passes : les options de probleme/zone2 dépendent de zone.
  for (const step of steps) {
    if (step.type === 'photo') continue
    if (step.when && !step.when(answers)) continue
    const v = raw[step.id]
    if (step.type === 'single') {
      const opts = resolve(step.options, answers)
      if (opts.includes(v)) answers[step.id] = v
    } else if (step.type === 'multi') {
      const opts = resolve(step.options, answers)
      const list = Array.isArray(v) ? [...new Set(v.filter((o) => opts.includes(o)))] : []
      const clean = step.exclusive && list.includes(step.exclusive) ? [step.exclusive] : list
      if (clean.length) answers[step.id] = clean
    } else if (step.type === 'text') {
      const t = String(v || '').trim().slice(0, step.maxLength || 500)
      if (t) answers[step.id] = t
    }
    if (!step.optional && answers[step.id] == null) missing.push(step.id)
  }
  return { answers, missing }
}

/** Résumé lisible (Airtable, pour Laury). Une ligne par question. */
export function answersSummary(answers = {}, steps = QUIZ_CHAUDES) {
  const lines = []
  for (const step of steps) {
    if (step.type === 'photo') continue
    const v = answers[step.id]
    if (v == null) continue
    const q = resolve(step.title, answers)
    lines.push(`${q}\n→ ${Array.isArray(v) ? v.join(' · ') : v}`)
  }
  return lines.join('\n\n')
}
