/**
 * Offres Stripe. Le serveur est la source de vérité pour les montants
 * (le client n'envoie jamais le prix). Upsell live = guide PDF 29 €.
 */
import { JANV_PRICES, livesPack } from "./janvier-launch.js";

export const VIP_ONCE_CENTS = 29900;
export const VIP_3X_CENTS = 9999;
export const VIP_6X_CENTS = 4999;
/** /vente : 359,99 € en 1×, 4 × 89,99 € ou 6 × 59,99 €. */
export const STUDIO_ONCE_CENTS = 35999;
export const STUDIO_4X_CENTS = 8999;
/** /vente-2x : 2 × 179,99 € (≈ 359,99 €). */
export const STUDIO_2X_CENTS = 17999;
/** /vente-6x : 6 × 59,99 € (≈ 359,99 €). */
export const STUDIO_6X_CENTS = 5999;
/** /vente-10x : 10 × 35,99 € (≈ 359,99 €). */
export const STUDIO_10X_CENTS = 3599;

/** false = /vente-vip reste en ligne, checkout VIP refusé. */
export const VIP_SALES_OPEN = false;
/** false = /vente reste en ligne, checkout Studio refusé. */
export const STUDIO_SALES_OPEN = true;

/** Image publique : Stripe la charge depuis internet (pas localhost). */
const PRODUCT_IMAGE = "https://www.yogyface.fr/logo-yogyface-dark.png";

const VIP_DESCRIPTION =
  "Avant-première plateforme · 299 € au lieu de 999 € · 18h de coaching · 12 mois d’accompagnement · diagnostic + renouvellement";

const JANV_COMPLET_DESCRIPTION =
  "YoGyFace Studio + 12 lives · offre Nouvel An 299 € au lieu de 359 € · diagnostic, ordonnance, programme 12 semaines · garantie 6 mois";
const JANV_SOLO_DESCRIPTION =
  "YoGyFace Studio en autonomie · offre Nouvel An 199 € · diagnostic, ordonnance, programme 12 semaines, sans lives";

const STUDIO_DESCRIPTION =
  "Programme YoGyFace Studio · 359,99 € · 12h de coaching · 6 mois d’accompagnement · diagnostic";

export const PLANS = {
  "vip-once": {
    offer: "vip",
    mode: "payment",
    fallbackUrl: "https://buy.stripe.com/7sY9AS2KtdrCcYF7aP8Zq0q",
    priceData: {
      currency: "eur",
      unit_amount: VIP_ONCE_CENTS,
      product_data: {
        name: "YoGyFace Reset — Offre VIP",
        description: VIP_DESCRIPTION,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "vip-3x": {
    offer: "vip",
    mode: "subscription",
    months: 3,
    fallbackUrl: "https://buy.stripe.com/8x214mcl35Za1fX66L8Zq0r",
    priceData: {
      currency: "eur",
      unit_amount: VIP_3X_CENTS,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Reset — Offre VIP (3 × 99,99 €)",
        description: `${VIP_DESCRIPTION} · 3 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "vip-6x": {
    offer: "vip",
    mode: "subscription",
    months: 6,
    priceData: {
      currency: "eur",
      unit_amount: VIP_6X_CENTS,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Reset — Offre VIP (6 × 49,99 €)",
        description: `${VIP_DESCRIPTION} · 6 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "studio-once": {
    offer: "studio",
    mode: "payment",
    priceData: {
      currency: "eur",
      unit_amount: STUDIO_ONCE_CENTS,
      product_data: {
        name: "YoGyFace Studio",
        description: STUDIO_DESCRIPTION,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "studio-2x": {
    offer: "studio",
    mode: "subscription",
    months: 2,
    priceData: {
      currency: "eur",
      unit_amount: STUDIO_2X_CENTS,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Studio (2 × 179,99 €)",
        description: `${STUDIO_DESCRIPTION} · 2 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "studio-4x": {
    offer: "studio",
    mode: "subscription",
    months: 4,
    priceData: {
      currency: "eur",
      unit_amount: STUDIO_4X_CENTS,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Studio (4 × 89,99 €)",
        description: `${STUDIO_DESCRIPTION} · 4 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "studio-6x": {
    offer: "studio",
    mode: "subscription",
    months: 6,
    priceData: {
      currency: "eur",
      unit_amount: STUDIO_6X_CENTS,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Studio (6 × 59,99 €)",
        description: `${STUDIO_DESCRIPTION} · 6 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "studio-10x": {
    offer: "studio",
    mode: "subscription",
    months: 10,
    priceData: {
      currency: "eur",
      unit_amount: STUDIO_10X_CENTS,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Studio (10 × 35,99 €)",
        description: `${STUDIO_DESCRIPTION} · 10 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  // Launch janvier 2027 (/studio-janvier). offer=studio pour l'app ;
  // `formule` + `coachingHours` disent si les 12 lives sont inclus.
  "janv-complet-once": {
    offer: "studio",
    campaign: "janv27",
    formule: "complet",
    coachingHours: 12,
    mode: "payment",
    priceData: {
      currency: "eur",
      unit_amount: JANV_PRICES.complet.onceCents,
      product_data: {
        name: "YoGyFace Studio + 12 lives",
        description: JANV_COMPLET_DESCRIPTION,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "janv-complet-6x": {
    offer: "studio",
    campaign: "janv27",
    formule: "complet",
    coachingHours: 12,
    mode: "subscription",
    months: JANV_PRICES.complet.months,
    priceData: {
      currency: "eur",
      unit_amount: JANV_PRICES.complet.monthlyCents,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Studio + 12 lives (6 × 49,83 €)",
        description: `${JANV_COMPLET_DESCRIPTION} · 6 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "janv-solo-once": {
    offer: "studio",
    campaign: "janv27",
    formule: "solo",
    coachingHours: 0,
    mode: "payment",
    priceData: {
      currency: "eur",
      unit_amount: JANV_PRICES.solo.onceCents,
      product_data: {
        name: "YoGyFace Studio (autonomie)",
        description: JANV_SOLO_DESCRIPTION,
        images: [PRODUCT_IMAGE],
      },
    },
  },
  "janv-solo-5x": {
    offer: "studio",
    campaign: "janv27",
    formule: "solo",
    coachingHours: 0,
    mode: "subscription",
    months: JANV_PRICES.solo.months,
    priceData: {
      currency: "eur",
      unit_amount: JANV_PRICES.solo.monthlyCents,
      recurring: { interval: "month" },
      product_data: {
        name: "YoGyFace Studio, autonomie (5 × 39,80 €)",
        description: `${JANV_SOLO_DESCRIPTION} · 5 mensualités`,
        images: [PRODUCT_IMAGE],
      },
    },
  },
};

export function isJanvPlan(plan) {
  return PLANS[plan]?.campaign === "janv27";
}

/** Metadata de formule posée sur la session / le PI / l'abo (lue par l'app). */
export function planFormuleMeta(plan) {
  const spec = PLANS[plan];
  if (!spec?.campaign) return {};
  return {
    campaign: spec.campaign,
    formule: spec.formule,
    coaching_hours: String(spec.coachingHours),
    garantie: spec.formule === "complet" ? "oui" : "non",
  };
}

/** Valeur Purchase Meta = montant du programme (1× ou N mensualités). */
export function purchaseValue(plan) {
  const spec = PLANS[plan];
  if (!spec) return 0;
  return ((spec.months || 1) * spec.priceData.unit_amount) / 100;
}

export function purchaseContentName(plan) {
  const kind = PLANS[plan]?.offer;
  if (kind === "vip") return "YoGyFace VIP";
  if (kind === "studio") return "YoGyFace Studio";
  return "YoGyFace";
}

/** false = après checkout Studio, confirmation directe. true = /vente-upsell. */
export const UPSELL_ENABLED = false;

/** true = après la formule 199 € de janvier → /studio-janvier-lives (lives 1 clic). */
export const JANV_LIVES_UPSELL_ENABLED = true;

/** Studio (/vente, /vente-2x, /vente-6x, /vente-10x) → guide. Janvier 199 € → lives. Pas VIP. */
export function shouldShowUpsell(plan) {
  const spec = PLANS[plan];
  if (spec?.campaign === "janv27") {
    return JANV_LIVES_UPSELL_ENABLED && spec.formule === "solo";
  }
  return UPSELL_ENABLED && spec?.offer === "studio";
}

/** Page d'upsell après le checkout (chemin, sans origine). */
export function upsellPathFor(plan) {
  return isJanvPlan(plan) ? "/studio-janvier-lives" : "/vente-upsell";
}

/** Kind lu par l'app pour créditer des heures de live (1 live = 1 h). */
export const LIVES_PACK_KIND = "lives_pack";

/**
 * customer_creation n’est valide qu’en mode payment.
 * En 4×/6× (subscription) Stripe 400 → « Impossible de créer le paiement ».
 */
export function checkoutCustomerFields({
  customerId = null,
  mode = "payment",
  showUpsell = false,
} = {}) {
  if (customerId) return { customer: customerId };
  if (showUpsell && mode === "payment") return { customer_creation: "if_required" };
  return {};
}

/**
 * CTA Checkout. Stripe refuse désormais `submit_type: pay` en mode
 * `subscription` (4×/6×/10×) → 500. On laisse le libellé Stripe par défaut.
 */
export function checkoutSubmitType(_mode = "payment") {
  return undefined;
}

/**
 * Kind lu par l’app. Ne pas remettre `studio_extension` :
 * ce kind crédite +12 h, +6 mois et un ticket diag.
 */
export const GUIDE_APPAREILS_KIND = "guide_appareils";

/** Produit / prix live Stripe (29 €). Le débit reprend ce price. */
export const UPSELL_STRIPE_PRODUCT_ID = "prod_VgfcYNB8PYv8td";
export const UPSELL_STRIPE_PRICE_ID = "price_1UfIHXAU0KXfGydpFI2wjmGp";

/** Offre complémentaire live — guide PDF, pas l’extension Studio. */
export const UPSELL_VARIANTS = {
  guide: {
    amountCents: 2900,
    compareAtCents: 5900,
    stripeProductId: UPSELL_STRIPE_PRODUCT_ID,
    stripePriceId: UPSELL_STRIPE_PRICE_ID,
    name: "Guide des appareils beauté à domicile",
    nameSub: "Masques LED, stylos, appareils : on fait le tri",
    image: "/upsell/guide-cover.jpg",
    headline: "Félicitations, tu rejoins YoGyFace STUDIO",
    sub: "Une dernière question : avant d’acheter un masque ou un stylo, tu veux le guide où je fais le tri ?",
    bullets: [
      "8 marques passées au crible, dont Nooance, MyBlend, Talika, CurrentBody, Lauvée et ZIIP",
      "Pour chacune : mon avis de pro, à côté de ce qu’on lit sur Internet",
      "Ce que j’ai vraiment testé, et ce que je n’ai pas testé",
      "Les 3 chiffres à vérifier avant d’acheter un masque LED",
      "Codes partenaires inclus dans le PDF",
    ],
  },
};

/** Upsell lives (janvier) : 3 packs au choix, montant fixé côté serveur. */
export const LIVES_UPSELL = {
  variant: "lives",
  name: "Pack de lives coaching",
  nameSub: "Je corrige ta technique en direct",
};

/** Plan janvier → lives ; sinon le guide. `packId` choisit le pack de lives. */
export function resolveUpsellOffer(plan, packId) {
  if (isJanvPlan(plan)) {
    const pack = livesPack(packId) || livesPack("lives-12");
    return {
      ...LIVES_UPSELL,
      packId: pack.id,
      lives: pack.lives,
      amountCents: pack.amountCents,
      name: `${pack.lives} lives coaching YoGyFace`,
    };
  }
  return { ...UPSELL_VARIANTS.guide, variant: "guide" };
}

/** Metadata du PaymentIntent. L’app livre le PDF sur `product_kind`. */
export function upsellStripeMeta({
  parentSessionId,
  origEmail = "",
  extra = {},
  plan = "",
  packId = "",
} = {}) {
  const offer = resolveUpsellOffer(plan, packId);
  const em = String(origEmail || "").trim().toLowerCase();
  if (offer.variant === "lives") {
    return {
      kind: "upsell",
      campaign: "janv27",
      product_id: offer.packId,
      product_kind: LIVES_PACK_KIND,
      product_label: offer.name,
      lives: String(offer.lives),
      coaching_hours: String(offer.lives),
      qty: "1",
      unit_amount_cents: String(offer.amountCents),
      amount_cents: String(offer.amountCents),
      upsell_variant: offer.variant,
      parent_session: parentSessionId,
      ...(em ? { orig_email: em, user_email: em } : {}),
      ...extra,
    };
  }
  return {
    kind: "upsell",
    product_id: GUIDE_APPAREILS_KIND,
    product_kind: GUIDE_APPAREILS_KIND,
    product_label: offer.name,
    stripe_product_id: offer.stripeProductId,
    stripe_price_id: offer.stripePriceId,
    qty: "1",
    unit_amount_cents: String(offer.amountCents),
    amount_cents: String(offer.amountCents),
    upsell_variant: offer.variant,
    parent_session: parentSessionId,
    ...(em ? { orig_email: em, user_email: em } : {}),
    ...extra,
  };
}
