import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import FunnelFooter from "../components/funnel-footer";
import VenteResultats from "../components/vente-resultats";
import VenteGarantie from "../components/vente-garantie";
import TrustpilotStars from "../components/trustpilot-stars";
import { captureEvent } from "../lib/analytics";
import { readPrefillContact, readPrefillEmail, startCheckoutSession } from "../lib/stripe-checkout";
import {
  JANV_LIVES_PACKS,
  JANV_PRICES,
  JANV_SALES_END,
  JANV_SALES_START,
  eurosFr,
  janvSalesPhase,
} from "../lib/janvier-launch";
import {
  Check,
  Countdown,
  GoldArch,
  JV,
  JanvierHeader,
  Kicker,
  Sparkle,
  StarField,
  useMounted,
} from "../components/janvier-ui";

const BASE_ITEMS = [
  ["Diagnostic personnalisé", "30 min de questionnaire, tests musculaires et photos : j'analyse TON visage."],
  ["Ordonnance beauté", "Tes 3 priorités, leurs causes, tes conseils skincare. Écrite à la main, sous 3 à 4 jours."],
  ["Programme guidé de 12 semaines", "3 à 10 min par jour. Tu sais quoi faire, chaque jour, et dans quel ordre."],
  ["Suivis photo", "À 1, 2, 3, 4, 5 et 6 mois, pour voir ton visage changer."],
  ["160+ exercices à vie", "La bibliothèque complète, par zone : ovale, regard, front, bouche, cou."],
];

const FORMULES = {
  solo: {
    name: "STUDIO",
    tagline: "en autonomie",
    prices: JANV_PRICES.solo,
    plans: { once: "janv-solo-once", multi: "janv-solo-5x" },
    extras: [
      ["Coachings live", false],
      ["Garantie résultats 6 mois", false],
    ],
    note: "Tu pourras ajouter des lives juste après ton achat.",
  },
  complet: {
    name: "STUDIO + 12 LIVES",
    tagline: "le plus complet",
    prices: JANV_PRICES.complet,
    plans: { once: "janv-complet-once", multi: "janv-complet-6x" },
    extras: [
      ["12 coachings live avec moi et mon équipe", true],
      ["Garantie résultats 6 mois", true],
    ],
    note: "Je corrige ta technique en direct, dès les premières semaines.",
  },
};

const STEPS = [
  {
    img: "/app/how-diagnostic.jpg",
    title: "Tu fais ton diagnostic",
    text: "Quand tu veux pendant les fêtes : pas de date de démarrage imposée.",
  },
  {
    img: "/ordonnance-montage-card.jpg",
    title: "Je te crée ton ordonnance",
    text: "Et ton programme, à la main, sous 3 à 4 jours. Chaque programme est unique.",
  },
  {
    img: "/programme-montage.jpg",
    title: "Tu en fais ton rituel 2027",
    text: "Quelques minutes par jour, le soir devant le miroir. Les effets se voient dès les premières semaines.",
  },
];

const CHOOSE = {
  solo: [
    "tu es à l'aise pour suivre une vidéo seule et te corriger",
    "tu veux d'abord découvrir ton diagnostic et ton programme",
    "tu préfères ajouter des lives plus tard, si tu en sens le besoin",
  ],
  complet: [
    "tu veux être sûre de faire les bons gestes dès le début",
    "tu as besoin d'un rendez-vous régulier pour rester motivée",
    "tu veux la garantie résultats 6 mois",
  ],
};

const FAQ = [
  [
    "Je n'ai pas le temps.",
    "Ton programme tient en quelques minutes par jour. Tu le fais le soir, devant le miroir, en te démaquillant.",
  ],
  [
    "À mon âge, c'est trop tard ?",
    "Non. Mes clientes ont de 30 à plus de 60 ans. Ton diagnostic part de ton visage d'aujourd'hui.",
  ],
  [
    "Et si je fais mal les exercices ?",
    "Chaque exercice a sa fiche : quoi faire, quoi éviter, combien de temps. Avec la formule 299 €, on corrige ta technique en live.",
  ],
  [
    "Quand est-ce que je commence ?",
    "Quand tu veux. Tu as accès à la plateforme dès le paiement, et tu fais ton diagnostic quand tu es prête, même pendant les fêtes.",
  ],
  [
    "Je peux payer en plusieurs fois ?",
    `Oui, sans frais : ${JANV_PRICES.solo.months} × ${eurosFr(JANV_PRICES.solo.monthlyCents)} € pour la formule 199 €, ou ${JANV_PRICES.complet.months} × ${eurosFr(JANV_PRICES.complet.monthlyCents)} € pour la formule 299 €. Tu as accès à tout dès le premier paiement.`,
  ],
  [
    "Comment fonctionne la garantie ?",
    "Elle est incluse dans la formule 299 €. Si après 6 mois, tes 12 lives, tes suivis photo et une pratique régulière tu ne vois aucune amélioration, je te rembourse, selon les conditions des CGV.",
  ],
];

/** Carte formule avec choix 1× / plusieurs fois. */
function FormuleCard({ id, open, onBuy, busy }) {
  const f = FORMULES[id];
  const dark = id === "complet";
  const [multi, setMulti] = useState(false);
  const plan = multi ? f.plans.multi : f.plans.once;
  const ink = dark ? "text-white" : "";
  return (
    <div
      className={`relative flex flex-col rounded-[2rem] p-7 md:p-9 ${
        dark ? "shadow-[0_30px_60px_rgba(63,10,31,0.35)]" : "bg-white ring-1 ring-[#5C1230]/10"
      }`}
      style={dark ? { background: `linear-gradient(160deg, ${JV.bordeaux}, ${JV.nuit})` } : undefined}
    >
      {dark && (
        <span
          className="absolute -top-4 right-7 rounded-full px-4 py-1.5 font-display font-black text-[12px] uppercase tracking-[0.1em]"
          style={{ background: JV.or, color: JV.nuit }}
        >
          Le plus complet
        </span>
      )}
      <p className="font-display font-black text-[14px] uppercase tracking-[0.12em]" style={{ color: dark ? JV.or : JV.bordeaux }}>
        {f.name}
      </p>
      <div className={`mt-3 flex items-end gap-3 ${ink}`} style={dark ? undefined : { color: JV.nuit }}>
        <span className="font-display font-black text-[4rem] md:text-[4.6rem] leading-[0.85] tracking-tighter">
          {multi ? eurosFr(f.prices.monthlyCents) : eurosFr(f.prices.onceCents)}€
        </span>
        {multi ? (
          <span className={`pb-2 text-[15px] ${dark ? "text-white/70" : "text-gris"}`}>× {f.prices.months} mois</span>
        ) : (
          f.prices.compareAtCents && (
            <span className="pb-2 text-[18px] line-through text-white/45">{eurosFr(f.prices.compareAtCents)} €</span>
          )
        )}
      </div>

      {/* 1× / plusieurs fois */}
      <div
        className={`mt-5 inline-flex self-start rounded-full p-1 text-[13px] font-semibold ${dark ? "bg-white/10" : "bg-[#F6E4E8]"}`}
        role="group"
        aria-label="Mode de paiement"
      >
        {[
          [false, "En 1 fois"],
          [true, `En ${f.prices.months} fois`],
        ].map(([v, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => setMulti(v)}
            aria-pressed={multi === v}
            className={`rounded-full px-4 py-1.5 transition ${
              multi === v
                ? dark
                  ? "bg-white text-[#3F0A1F]"
                  : "bg-[#5C1230] text-white"
                : dark
                  ? "text-white/70"
                  : "text-[#5C1230]/70"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className={`mt-6 divide-y ${dark ? "divide-white/10" : "divide-[#5C1230]/10"} border-t ${dark ? "border-white/10" : "border-[#5C1230]/10"}`}>
        {BASE_ITEMS.map(([t]) => (
          <li key={t} className={`flex items-center gap-3 py-3 text-[15.5px] ${dark ? "text-white" : "text-noir/85"}`}>
            <Check color={dark ? JV.or : JV.bordeaux} /> {t}
          </li>
        ))}
        {f.extras.map(([t, on]) => (
          <li
            key={t}
            className={`flex items-center gap-3 py-3 text-[15.5px] ${
              on ? (dark ? "text-white font-semibold" : "text-noir") : "text-noir/35"
            }`}
          >
            {on ? <Check color={dark ? JV.or : JV.bordeaux} /> : <span className="w-[18px] text-center">–</span>} {t}
          </li>
        ))}
      </ul>

      <p className={`mt-5 text-[13.5px] ${dark ? "text-white/65" : "text-gris"}`}>{f.note}</p>

      <div className="mt-auto pt-7">
        <button
          type="button"
          disabled={!open || busy}
          onClick={() => onBuy(plan, id)}
          className={`w-full rounded-full px-6 py-4 font-display font-bold text-[16px] tracking-tight transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 ${
            dark ? "shadow-[0_12px_30px_rgba(209,162,86,0.35)]" : "text-white"
          }`}
          style={dark ? { background: JV.or, color: JV.nuit } : { background: JV.bordeaux }}
        >
          {busy === plan
            ? "Un instant…"
            : open
              ? `Je choisis ${id === "complet" ? "299 €" : "199 €"}${multi ? ` en ${f.prices.months} fois` : ""} →`
              : "Ouverture le 28 décembre à 9h"}
        </button>
        <p className={`mt-3 text-center text-[12px] ${dark ? "text-white/50" : "text-gris/70"}`}>
          Paiement sécurisé · {multi ? "sans frais" : "accès immédiat"}
        </p>
      </div>
    </div>
  );
}

export default function StudioJanvier() {
  const [searchParams] = useSearchParams();
  const mounted = useMounted();
  // ?apercu=1 : relecture de la page ouverte avant le 28 (le serveur refuse quand même le paiement).
  const realPhase = mounted ? janvSalesPhase() : "avant";
  const phase = mounted && searchParams.get("apercu") === "1" ? "ouverte" : realPhase;
  const open = phase === "ouverte";
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const buy = async (plan, formule) => {
    setBusy(plan);
    setError("");
    captureEvent("janv_checkout_click", { plan, formule });
    try {
      const email = readPrefillEmail(searchParams);
      const { firstName, phone } = readPrefillContact(searchParams);
      const data = await startCheckoutSession({ plan, email, firstName, phone, cancelPath: "/studio-janvier" });
      window.location.href = data.url || data.fallbackUrl;
    } catch (e) {
      setError(
        e?.message === "Ventes fermées"
          ? "Les inscriptions ne sont pas ouvertes en ce moment."
          : "Le paiement n'a pas pu s'ouvrir. Réessaie, ou écris-moi à contact@yogyface.fr.",
      );
      setBusy("");
    }
  };

  const toFormules = (
    <a
      href="#formules"
      className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-display font-bold text-[16px] tracking-tight shadow-[0_12px_30px_rgba(92,18,48,0.25)] transition hover:-translate-y-0.5 text-white"
      style={{ background: JV.bordeaux }}
    >
      Je choisis ma formule <span className="transition group-hover:translate-x-1">→</span>
    </a>
  );

  return (
    <>
      <SEO
        title="Nouvelle année, nouvelle moi · YoGyFace STUDIO"
        description="YoGyFace STUDIO en deux formules jusqu'au 5 janvier : 199 € en autonomie ou 299 € avec 12 lives."
        path="/studio-janvier"
        noindex
      />

      {/* Barre d'offre collante */}
      <div className="sticky top-0 z-40 px-[4%] py-2.5 text-white" style={{ background: JV.nuit }}>
        <div className="max-w-[1120px] mx-auto flex items-center justify-center gap-3 md:gap-6 text-center">
          {phase === "fermee" ? (
            <p className="text-[13px] md:text-[14px] font-semibold">L'offre Nouvel An est terminée.</p>
          ) : phase === "avant" ? (
            <p className="text-[13px] md:text-[14px] font-semibold">
              <Sparkle size={10} className="inline mr-2" style={{ color: JV.or }} />
              Ouverture le lundi 28 décembre à 9h
            </p>
          ) : (
            <>
              <p className="text-[12px] md:text-[14px] font-semibold leading-tight">
                <span className="hidden sm:inline">Offre Nouvel An · </span>se termine dans
              </p>
              <Countdown target={JANV_SALES_END} compact />
            </>
          )}
        </div>
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: JV.creme }}>
        <span
          className="pointer-events-none absolute -top-6 left-[3%] font-display font-black text-[clamp(7rem,22vw,17rem)] leading-none tracking-tighter select-none"
          style={{ color: "#F3E3E6" }}
          aria-hidden="true"
        >
          2027
        </span>
        <StarField className="opacity-70" />
        <JanvierHeader />
        <div className="relative z-10 max-w-[1120px] mx-auto px-[5%] pt-8 pb-16 md:pt-14 md:pb-24 grid md:grid-cols-[1.1fr_0.9fr] gap-12 md:gap-16 items-center">
          <div className="text-center md:text-left">
            <Kicker color={JV.bordeaux}>Nouvelle année, nouvelle moi</Kicker>
            <h1 className="mt-2 font-display font-black tracking-tighter leading-[0.92] text-[clamp(2.5rem,7vw,4.8rem)]" style={{ color: JV.nuit }}>
              TON VISAGE DE 2027
              <br />
              COMMENCE ICI
            </h1>
            <p className="mt-6 text-gris text-[16px] md:text-[18px] leading-relaxed max-w-[520px] mx-auto md:mx-0">
              YoGyFace STUDIO, mon programme personnalisé pour ton visage, s'ouvre en{" "}
              <strong className="text-noir">deux formules</strong>, jusqu'au 5 janvier à minuit.
            </p>
            <div className="mt-8 flex justify-center md:justify-start gap-3">
              <div className="rounded-2xl bg-white px-6 py-4 text-center shadow-[0_10px_30px_rgba(63,10,31,0.08)] ring-1 ring-[#5C1230]/10">
                <p className="font-display font-black text-[2rem] leading-none" style={{ color: JV.nuit }}>
                  199€
                </p>
                <p className="mt-1 text-[13px] text-gris">en autonomie</p>
              </div>
              <div className="rounded-2xl px-6 py-4 text-center text-white shadow-[0_14px_30px_rgba(63,10,31,0.3)]" style={{ background: JV.nuit }}>
                <p className="font-display font-black text-[2rem] leading-none">
                  299€ <span className="text-[14px] font-semibold line-through text-white/45">359€</span>
                </p>
                <p className="mt-1 text-[13px] text-white/75">+ 12 lives</p>
              </div>
            </div>
            <div className="mt-8">{toFormules}</div>
            <div className="mt-5 flex items-center justify-center md:justify-start gap-2 text-[13px] text-gris">
              <TrustpilotStars size={14} /> 4.9/5 · 1200+ femmes accompagnées
            </div>
          </div>
          <GoldArch
            src="/laury-ecriture.webp"
            alt="Laury à son bureau, souriante, prépare un programme"
            className="mx-auto w-[78%] max-w-[390px] aspect-[3/4]"
          />
        </div>
      </section>

      {/* Bandeau or */}
      <section className="px-[5%] py-4 overflow-hidden" style={{ background: JV.or, color: JV.nuit }}>
        <div className="max-w-[1100px] mx-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-display font-bold uppercase tracking-[0.08em] text-[12.5px] md:text-[14px]">
          {["Diagnostic", "Ordonnance beauté", "Programme 12 semaines", "160+ exercices"].map((t, i) => (
            <span key={t} className="inline-flex items-center gap-6">
              {i > 0 && <Sparkle size={9} />}
              {t}
            </span>
          ))}
        </div>
      </section>

      {/* Problème */}
      <section className="relative overflow-hidden px-[5%] py-16 md:py-24 text-white" style={{ background: JV.nuit }}>
        <StarField className="opacity-50" />
        <div className="relative z-10 max-w-[860px] mx-auto text-center">
          <Kicker>Le bon geste dans le mauvais ordre, ça ne donne rien</Kicker>
          <h2 className="mt-2 font-display font-black tracking-tighter text-[clamp(1.8rem,4.6vw,3.1rem)] leading-[0.95]">
            POURQUOI TES EXERCICES TROUVÉS SUR INTERNET NE MARCHENT PAS
          </h2>
          <div className="mt-8 grid md:grid-cols-2 gap-4 text-left">
            <div className="rounded-3xl bg-[#FFF8F4] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
              <p className="font-display font-black text-[18px]" style={{ color: JV.bordeaux }}>
                Un muscle trop contracté
              </p>
              <p className="mt-2 text-[#3b2330] text-[15px] leading-relaxed">
                Qu'on tonifie encore, ça marque davantage. Il faut d'abord le relâcher.
              </p>
            </div>
            <div className="rounded-3xl bg-[#FFF8F4] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
              <p className="font-display font-black text-[18px]" style={{ color: JV.bordeaux }}>
                Un muscle endormi
              </p>
              <p className="mt-2 text-[#3b2330] text-[15px] leading-relaxed">
                Qu'on ne réveille jamais, ça continue de tomber. Il faut le cibler, au bon moment.
              </p>
            </div>
          </div>
          <p className="mt-8 text-white/85 text-[17px] leading-relaxed">
            C'est pour ça que tout commence par ton <strong className="text-white">diagnostic</strong> : savoir
            quoi relâcher, quoi tonifier, et dans quel ordre. Plus de devinettes.
          </p>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="px-[5%] py-16 md:py-24 bg-white">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-12">
            <Kicker color={JV.bordeaux}>Comment ça marche</Kicker>
            <h2 className="mt-1 font-display font-black tracking-tighter text-[clamp(1.8rem,4.4vw,3rem)] leading-none" style={{ color: JV.nuit }}>
              UN PLAN POUR TON VISAGE
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5 md:gap-7">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-3xl overflow-hidden ring-1 ring-[#5C1230]/10" style={{ background: JV.creme }}>
                <div className="aspect-[4/3] bg-[#F7F2F0] overflow-hidden">
                  <img src={s.img} alt="" className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="p-6">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: JV.or }}>
                    Étape {i + 1}
                  </p>
                  <h3 className="mt-1 font-display font-black text-[20px] tracking-tight" style={{ color: JV.nuit }}>
                    {s.title}
                  </h3>
                  <p className="mt-2 text-gris text-[15px] leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <VenteResultats cta={toFormules} />

      {/* Formules */}
      <section id="formules" className="relative scroll-mt-14 px-[5%] py-16 md:py-24" style={{ background: JV.creme }}>
        <div className="max-w-[1080px] mx-auto">
          <div className="text-center mb-12">
            <Kicker color={JV.bordeaux}>Avec ou sans lives</Kicker>
            <h2 className="mt-1 font-display font-black tracking-tighter text-[clamp(1.9rem,4.6vw,3.2rem)] leading-none" style={{ color: JV.nuit }}>
              CHOISIS TA FORMULE
            </h2>
            {phase === "avant" && (
              <p className="mt-4 text-gris text-[15px]">
                Les inscriptions ouvrent le lundi 28 décembre à 9h.
              </p>
            )}
          </div>

          {phase === "fermee" ? (
            <div className="max-w-[560px] mx-auto rounded-3xl bg-white p-8 text-center ring-1 ring-[#5C1230]/10">
              <p className="font-display font-black text-[22px]" style={{ color: JV.nuit }}>
                L'offre Nouvel An est terminée
              </p>
              <p className="mt-3 text-gris text-[15px]">
                Merci à toutes celles qui m'ont rejointe. Pour être prévenue de la prochaine ouverture,
                écris-moi à contact@yogyface.fr.
              </p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 gap-6 md:gap-8 items-stretch">
                <FormuleCard id="solo" open={open} onBuy={buy} busy={busy} />
                <FormuleCard id="complet" open={open} onBuy={buy} busy={busy} />
              </div>
              {error && (
                <p role="alert" className="mt-5 text-center text-[14px] font-semibold" style={{ color: JV.bordeaux }}>
                  {error}
                </p>
              )}
              <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 rounded-3xl px-6 py-5" style={{ background: JV.rose }}>
                <div>
                  <p className="font-display font-black text-[17px]" style={{ color: JV.nuit }}>
                    Lives en option avec la formule 199 €
                  </p>
                  <p className="text-[13.5px] text-gris">Proposés en 1 clic juste après ton achat.</p>
                </div>
                <div className="flex gap-2.5">
                  {JANV_LIVES_PACKS.map((p) => (
                    <div key={p.id} className="rounded-2xl bg-white px-4 py-2.5 text-center">
                      <p className="font-display font-black text-[17px]" style={{ color: JV.bordeaux }}>
                        {eurosFr(p.amountCents)}€
                      </p>
                      <p className="text-[12px] text-gris">{p.lives} lives</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Comment choisir */}
      <section className="px-[5%] py-16 md:py-20 bg-white">
        <div className="max-w-[1000px] mx-auto">
          <div className="text-center mb-10">
            <Kicker color={JV.bordeaux}>Ma réponse honnête</Kicker>
            <h2 className="mt-1 font-display font-black tracking-tighter text-[clamp(1.7rem,4vw,2.6rem)] leading-none" style={{ color: JV.nuit }}>
              COMMENT CHOISIR ?
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              ["solo", "Prends 199 € si :"],
              ["complet", "Prends 299 € si :"],
            ].map(([k, title]) => (
              <div key={k} className="rounded-3xl p-7 ring-1 ring-[#5C1230]/10" style={{ background: k === "complet" ? JV.rose : JV.creme }}>
                <p className="font-display font-black text-[20px]" style={{ color: JV.nuit }}>
                  {title}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {CHOOSE[k].map((t) => (
                    <li key={t} className="flex gap-3 text-[15px] text-noir/80 leading-relaxed">
                      <Check className="mt-0.5" color={JV.bordeaux} /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center font-serif italic text-[19px]" style={{ color: JV.bordeaux }}>
            Dans un live, je regarde ta pratique et je corrige : la pression, le sens, la respiration.
            C'est souvent là que les résultats décollent.
          </p>
        </div>
      </section>

      {/* Garantie (formule 299 €) */}
      <div className="bg-creme pt-12 text-center">
        <span className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white" style={{ background: JV.bordeaux }}>
          <Sparkle size={10} style={{ color: JV.or }} /> Incluse dans la formule 299 €
        </span>
      </div>
      <VenteGarantie />

      {/* FAQ */}
      <section className="px-[5%] py-16 md:py-20 bg-white">
        <div className="max-w-[780px] mx-auto">
          <h2 className="text-center font-display font-black tracking-tighter text-[clamp(1.7rem,4vw,2.6rem)] leading-none mb-10" style={{ color: JV.nuit }}>
            TES QUESTIONS, MES RÉPONSES
          </h2>
          <div className="space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl px-6 py-4 ring-1 ring-[#5C1230]/10" style={{ background: JV.creme }}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display font-bold text-[16px]" style={{ color: JV.nuit }}>
                  {q}
                  <span className="text-[22px] leading-none transition group-open:rotate-45" style={{ color: JV.or }}>
                    +
                  </span>
                </summary>
                <p className="mt-3 text-gris text-[15px] leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="relative overflow-hidden px-[5%] py-16 md:py-24 text-center text-white" style={{ background: `radial-gradient(120% 90% at 50% 0%, ${JV.bordeaux} 0%, ${JV.nuit} 65%)` }}>
        <StarField />
        <div className="relative z-10">
          <Kicker>Cette fois, avec un vrai plan</Kicker>
          <h2 className="mt-2 font-display font-black tracking-tighter text-[clamp(2rem,5vw,3.4rem)] leading-[0.95]">
            ON PRÉPARE 2027 ENSEMBLE ?
          </h2>
          {phase !== "fermee" && (
            <div className="mt-8">
              <p className="text-white/60 text-[14px] mb-3">
                {phase === "avant" ? "Ouverture dans :" : "L'offre se termine dans :"}
              </p>
              <Countdown target={phase === "avant" ? JANV_SALES_START : JANV_SALES_END} />
            </div>
          )}
          <div className="mt-9">
            <a
              href="#formules"
              className="inline-flex items-center gap-2 rounded-full px-8 py-4 font-display font-bold text-[16px] shadow-[0_12px_30px_rgba(209,162,86,0.35)] transition hover:-translate-y-0.5"
              style={{ background: JV.or, color: JV.nuit }}
            >
              Je choisis ma formule →
            </a>
          </div>
          <p className="mt-6 text-white/70 text-[15px]">À très vite,</p>
          <p className="font-serif italic text-[22px]" style={{ color: JV.orClair }}>
            Laury, ta coach 🍃
          </p>
        </div>
      </section>

      <FunnelFooter />
    </>
  );
}
