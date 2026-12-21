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

/**
 * Écrans de la variante chaudes (pas de 2e zone, Marin 21/12). type : single | multi | text | photo.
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

/* ── Variante « froides » v2 (validée par Marin le 21/12, 12h43) ──────────
 * Nouveau funnel (pas Custom One) : 15 questions + photo, plus des écrans
 * d'enseignement pour des leads qui ne connaissent pas la méthode.
 * Spec : emails-noel-janvier-2027/quiz-lp/quiz-froides.md.
 * Types en plus des questions : info (titre + accent + blocs), tf (vrai ou
 * faux, explication après le clic), score, loader (avance tout seul).
 * Texte riche : **gras**, retour à la ligne = \n.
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

const BA = (n) => `/ba-${String(n).padStart(2, '0')}.webp`

/** Phrase d'E7 selon la réponse « Et ça a donné quoi ? ». */
const POURQUOI_RESULTAT = {
  "Ça a marché un temps puis c'est revenu": "Normal : on agissait sur l'effet, pas sur la cause.",
  "Je n'ai vu aucune différence": "Normal : rien n'allait jusqu'au muscle.",
  "Je n'ai pas tenu dans la durée": "C'est pour ça que je cale ta routine sur le temps que tu as vraiment.",
  "Je n'ai encore rien commencé": 'Tant mieux : tu pars du bon pied.',
}

/** Paliers du score vrai ou faux (E6). */
export const VF_BANDS = [
  { min: 5, title: 'Impressionnant.', text: 'Tu en sais déjà beaucoup, on va pouvoir aller loin, vite.' },
  { min: 3, title: 'Pas mal du tout.', text: 'De bons réflexes, et quelques idées reçues à défaire ensemble.' },
  { min: 0, title: "Tu n'es pas la seule.", text: 'La plupart des femmes tombent dans ces pièges. Ta routine va tout éclaircir.' },
]

const tf = (n, statement, correct, explanation, extra = {}) => ({
  id: `vf${n}`,
  type: 'tf',
  n,
  title: `« ${statement} »`,
  options: ['Vrai', 'Faux'],
  correct,
  explanation,
  ...extra,
})

export const QUIZ_FROIDES = [
  // Partie 1 · Faire connaissance
  {
    id: 'e1',
    type: 'info',
    eyebrow: 'Cadeau de Noël',
    title: 'Ta lecture visage,',
    accent: 'offerte pour Noël.',
    beforeAfter: { src: BA(4), before: "Aujourd'hui", after: 'Après 28 jours' },
    loader: 'Je prépare tes questions…',
    note: "Résultats individuels, ils varient d'une personne à l'autre.",
    cta: 'Commencer',
  },
  {
    id: 'e2',
    type: 'info',
    title: 'Elles ont déjà commencé',
    accent: 'leur pratique avec moi.',
    gallery: [1, 2, 3, 5, 6, 7].map(BA),
    galleryNote: 'Glisse pour voir les autres · résultats individuels',
    study: [
      'Prouvé scientifiquement.',
      "Northwestern University, 2018 (JAMA Dermatology) : des femmes de 40 à 65 ans ont pratiqué des exercices du visage pendant 20 semaines. Des dermatologues indépendants leur ont donné en moyenne **3 ans de moins** sur photo. Les joues et l'ovale ont le plus progressé.",
    ],
    cta: 'Suivant',
  },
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
    columns: 2,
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

  // Partie 2 · Comprendre ce qui se passe
  {
    id: 'e3',
    type: 'info',
    eyebrow: 'Le savais-tu ? 1/2',
    title: 'Ton visage raconte',
    accent: 'tes habitudes.',
    image: '/quiz-janvier/jumelles.webp',
    study: [
      "La preuve que ce n'est pas que génétique.",
      "Ces jumelles ont exactement le même ADN. Pourtant l'une paraît plusieurs années de plus que l'autre. La différence ? Pas les gènes : **le soleil, le tabac, le stress, les habitudes.**",
    ],
    quote: "Et si ce n'est pas que génétique… alors tu as le pouvoir de changer les choses.",
    cta: 'Suivant',
  },
  {
    id: 'e4',
    type: 'info',
    eyebrow: 'Le savais-tu ? 2/2',
    title: 'Sous ta peau,',
    accent: '4 couches.',
    image: '/quiz-janvier/couches.webp',
    study: [
      'Une seule dont on ne te parle jamais.',
      "**L'épiderme**, la surface : c'est là qu'agissent les crèmes.\n**Le derme**, collagène et élastine : il s'affine avec les années.\n**L'hypoderme**, la graisse qui donne le volume : elle fond et glisse avec l'âge.\n**Les muscles**, la charpente de tout le reste. Ils perdent du tonus si on ne les fait pas travailler. **C'est là que je travaille avec toi.**",
    ],
    cta: 'Suivant',
  },
  {
    id: 'e5',
    type: 'info',
    eyebrow: 'Partie 2',
    title: 'Vrai',
    accent: 'ou faux ?',
    arch: '/laury-expertise.webp',
    quote: 'Avant d\'aller plus loin, on vérifie ce que tu sais vraiment sur ta peau. 6 idées reçues : réponds à l\'instinct, je t\'explique chaque réponse.',
    cta: "C'est parti",
  },
  tf(1, "Les rides d'expression viennent de muscles trop faibles.", 'Faux', "C'est l'inverse : elles viennent de muscles trop contractés, trop souvent. Un front qui se plisse, des sourcils qui se froncent… le muscle plie la peau au même endroit des milliers de fois. C'est pour ça que je commence toujours par **détendre** avant de tonifier."),
  tf(2, 'Le collagène de ma crème pénètre en profondeur pour repulper ma peau.', 'Faux', "La molécule de collagène est bien trop grosse pour traverser l'épiderme. Elle reste en surface et hydrate, c'est tout. Ce n'est pas inutile, mais ce n'est pas ce qui repulpe."),
  tf(3, 'Une crème anti-âge peut agir sur les muscles du visage.', 'Faux', "Les crèmes agissent sur l'épiderme. Les muscles sont 3 couches plus bas. Aucune crème n'y arrive. Pour les muscles, il n'y a qu'un moyen : les faire travailler."),
  tf(4, 'Dormir sur le côté ou sur le ventre peut marquer le visage.', 'Vrai', "Les rides de compression : l'oreiller appuie sur ta peau 7 à 8 heures par nuit, toujours du même côté. C'est souvent pour ça qu'un côté du visage est plus marqué que l'autre."),
  tf(5, "Si l'ovale se relâche, c'est surtout à cause de la gravité.", 'Faux', "La gravité est la même pour tout le monde. Ce qui change, c'est le tonus des muscles qui tiennent l'ovale. Pense aux fessiers : quand on les travaille, ils remontent, gravité ou pas. Le visage fonctionne pareil."),
  tf(6, 'On peut redonner du volume à son visage naturellement, sans injection.', 'Vrai', "Oui ! Un muscle stimulé reprend du volume, comme n'importe quel muscle du corps. C'est ce qu'a montré l'étude de Northwestern : environ 3 ans de moins en 20 semaines.", { cta: 'Voir mon score' }),
  { id: 'e6', type: 'score', cta: 'Continuer' },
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
    options: Object.keys(POURQUOI_RESULTAT),
  },
  {
    id: 'e7',
    type: 'info',
    title: "Ce n'est pas toi.",
    accent: "C'est la méthode.",
    cards: [
      ["Ce qu'on te vend", 'Des soins qui agissent en surface ou pour un temps. Quand on arrête, ça revient.', 'bad'],
      [
        'Ce que je te propose',
        "Agir à la racine, sur les muscles : détendre ce qui est crispé, puis tonifier ce qui s'est relâché. Quelques minutes par jour, et c'est toi qui gardes la main.",
        'good',
      ],
    ],
    body: (a) => (POURQUOI_RESULTAT[a.resultat] ? `**${POURQUOI_RESULTAT[a.resultat]}**` : ''),
    cta: 'Ça me parle',
  },

  // Partie 3 · Ton visage
  {
    id: 'e8',
    type: 'info',
    eyebrow: 'Partie 3',
    title: 'Maintenant,',
    accent: 'ton visage.',
    image: '/laury-profil.webp',
    quote: 'Quelques questions et un petit test à faire devant ton miroir. Installe-toi, ton téléphone à la main.',
    cta: 'Je suis prête',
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
    id: 'test_miroir',
    type: 'single',
    eyebrow: 'Test miroir',
    title: 'Serre les dents et pose tes doigts sur tes joues, juste devant les oreilles. Tu sens quoi ?',
    options: ['Un muscle dur, et ça tire un peu', "C'est sensible, voire douloureux", 'Rien de particulier'],
  },
  {
    id: 'peau_epaisseur',
    type: 'single',
    title: 'Pince doucement la peau de ta joue : elle est plutôt…',
    options: ['Fine (elle marque vite, on voit les petits vaisseaux)', 'Normale', 'Épaisse (pores visibles, peu de ridules)'],
  },
  byId('peau_reaction'),
  {
    id: 'e9',
    type: 'info',
    eyebrow: 'Bon à savoir',
    title: 'Chaque visage est unique,',
    accent: 'ta routine aussi.',
    body: "Tes traits, tes tensions, tes habitudes, ton âge : deux femmes n'ont jamais le même visage.",
    cards: [
      ['Un programme générique', 'Les mêmes exercices pour toutes. Certains ne te servent à rien, d\'autres peuvent même accentuer une ride.', 'bad'],
      ['Une routine pour toi', "Des exercices choisis pour ton visage et tes causes. C'est ce que je prépare avec tes réponses.", 'good'],
    ],
    cta: 'Logique',
  },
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
    columns: 2,
  },
  {
    id: 'e10',
    type: 'info',
    eyebrow: 'Ton diagnostic',
    title: 'Bonne nouvelle :',
    accent: "j'ai ce qu'il me faut.",
    arch: '/laury-hero.webp',
    body: (a) =>
      `Avec tes réponses, je sais déjà sur quels muscles travailler pour ${tonZone(a.zone)}. Les femmes que j'ai accompagnées avec la même gêne ont vu de beaux changements en quelques semaines.`,
    note: 'Résultats individuels, ils varient.',
    study: ['Deux dernières choses', 'Pour que mon retour soit vraiment précis.'],
    cta: 'Continuer',
  },
  { ...byId('priorite_laury'), id: 'priorite', hint: 'Facultatif · 500 caractères max.' },
  byId('photo'),
  { id: 'e11', type: 'loader', title: 'Je prépare', accent: 'ta lecture visage…', arch: '/laury-hero.webp', note: 'Zone · habitudes · tensions · peau', ms: 2600 },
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
    submit: 'Recevoir mon retour vidéo personnalisé ✨',
  },
}

/** Écrans qui attendent une réponse (les autres : info, score, loader). */
export const ANSWER_TYPES = ['single', 'multi', 'text', 'photo', 'tf']
export const isQuestion = (step) => ['single', 'multi', 'text', 'photo'].includes(step?.type)

/** Score vrai ou faux : nombre de bonnes réponses sur le nombre d'écrans tf. */
export function vfScore(answers = {}, steps = QUIZ_FROIDES) {
  const tfs = steps.filter((s) => s.type === 'tf')
  return { score: tfs.filter((s) => answers[s.id] === s.correct).length, total: tfs.length }
}

export function vfBand(score) {
  return VF_BANDS.find((b) => score >= b.min) || VF_BANDS[VF_BANDS.length - 1]
}

/** Valeur résolue d'une propriété qui peut dépendre des réponses. */
export function resolve(value, answers) {
  return typeof value === 'function' ? value(answers || {}) : value
}

/** Écrans visibles pour ces réponses (écrans avec `when`). */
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
  if (step.type === 'single' || step.type === 'tf') return resolve(step.options, answers).includes(value)
  if (!ANSWER_TYPES.includes(step.type)) return true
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
  // Deux passes : les options de probleme dépendent de zone.
  for (const step of steps) {
    if (step.type === 'photo' || !ANSWER_TYPES.includes(step.type)) continue
    if (step.when && !step.when(answers)) continue
    const v = raw[step.id]
    if (step.type === 'single' || step.type === 'tf') {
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
  if (steps.some((s) => s.type === 'tf')) answers.vf_score = vfScore(answers, steps).score
  return { answers, missing }
}

/** Résumé lisible (Airtable, pour Laury). Une ligne par question. */
export function answersSummary(answers = {}, steps = QUIZ_CHAUDES) {
  const lines = []
  const lastTf = steps.filter((s) => s.type === 'tf').pop()
  for (const step of steps) {
    if (step.type === 'photo' || !ANSWER_TYPES.includes(step.type)) continue
    const v = answers[step.id]
    if (v == null) continue
    const q = resolve(step.title, answers)
    const mark = step.type === 'tf' ? (v === step.correct ? ' ✓' : ` ✗ (c'est ${step.correct.toLowerCase()})`) : ''
    lines.push(`${q}\n→ ${Array.isArray(v) ? v.join(' · ') : v}${mark}`)
    if (step === lastTf) {
      const { score, total } = vfScore(answers, steps)
      lines.push(`Score vrai ou faux\n→ ${score}/${total}`)
    }
  }
  return lines.join('\n\n')
}
