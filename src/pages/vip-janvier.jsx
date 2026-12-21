import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import JanvierQuiz from "../components/janvier-quiz";
import SEO from "../components/SEO";
import FunnelFooter from "../components/funnel-footer";
import TrustpilotStars from "../components/trustpilot-stars";
import { captureEvent } from "../lib/analytics";
import { waitlistEmailFromSearch, waitlistPrenomFromSearch } from "../lib/waitlist";
import {
  JANV_DRAW_DATE_LABEL,
  JANV_DRAW_WINNERS,
  JANV_SALES_START,
  janvSalesPhase,
} from "../lib/janvier-launch";
import {
  Countdown,
  GoldArch,
  JV,
  JanvierHeader,
  Kicker,
  Sparkle,
  StarField,
  useMounted,
} from "../components/janvier-ui";

const STEPS = [
  {
    n: "1",
    when: "Maintenant",
    title: "Tu fais ton quiz visage",
    text: "3 minutes pour me dire ce qui te préoccupe, ton rythme et tes habitudes. C'est ce qui t'inscrit sur ma liste VIP.",
  },
  {
    n: "2",
    when: JANV_DRAW_DATE_LABEL,
    title: "Le tirage au sort",
    text: `${JANV_DRAW_WINNERS} chanceuses reçoivent leur lecture visage en vidéo, faite par moi. Toutes les autres reçoivent une routine adaptée à leur visage.`,
  },
  {
    n: "3",
    when: "lundi 28 décembre, 9h",
    title: "La vente privée s'ouvre",
    text: "Tu reçois le lien en premier, avec le prix Nouvel An de YoGyFace STUDIO, jusqu'au 5 janvier.",
  },
];

const LECTURE = [
  "Je regarde ton visage, de face et de profil",
  "Je t'explique ce que je vois, avec des mots simples",
  "Je te dis quoi relâcher, quoi tonifier, et dans quel ordre",
  "Tu repars avec tes 2 ou 3 priorités pour 2027",
];

/** Valeur d'URL AC : tag non remplacé (%PHONE%…) → vide. */
function urlParam(searchParams, key) {
  const v = (searchParams.get(key) || "").trim();
  return /%[^%\s]+%/.test(v) ? "" : v.slice(0, 80);
}

/** Bouton qui ouvre le quiz (sur la page même, plein écran). */
function QuizButton({ label, onOpen, className = "" }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 font-display font-bold text-[15px] md:text-[16px] tracking-tight shadow-[0_12px_30px_rgba(209,162,86,0.35)] transition hover:-translate-y-0.5 ${className}`}
      style={{ background: JV.or, color: JV.nuit }}
    >
      {label}
      <span className="transition group-hover:translate-x-1">→</span>
    </button>
  );
}

/** LP liste VIP + tirage. `variant` : quiz du segment (chaudes par défaut). */
export default function VipJanvier({ variant = "chaudes" }) {
  const [searchParams] = useSearchParams();
  const mounted = useMounted();
  const email = mounted ? waitlistEmailFromSearch(searchParams) : "";
  const prenom = mounted ? waitlistPrenomFromSearch(searchParams) : "";
  const phase = mounted ? janvSalesPhase() : "avant";
  const [quizOpen, setQuizOpen] = useState(false);
  const lead = {
    email,
    prenom,
    phone: mounted ? urlParam(searchParams, "phone") : "",
    airtableRecordID: mounted ? urlParam(searchParams, "airtableRecordID") : "",
  };
  // Suivi des visites depuis les emails → Airtable (Inscriptions.visitedXmasQuizzPage).
  const recordId = lead.airtableRecordID;
  useEffect(() => {
    if (!/^rec[A-Za-z0-9]{14}$/.test(recordId || "")) return;
    const page = variant === "chaudes" ? "quizz-de-noel-c" : "quizz-de-noel-f";
    fetch("/api/janvier/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recordId, page }),
      keepalive: true,
    }).catch(() => {});
  }, [recordId, variant]);

  const openQuiz = () => {
    captureEvent("janv_vip_quiz_click", { variant });
    setQuizOpen(true);
  };

  return (
    <>
      <SEO
        title="Liste VIP · Mon cadeau de Noël"
        description="Rejoins la liste VIP YoGyFace : tirage au sort de Noël et vente privée du 28 décembre."
        path={variant === "chaudes" ? "/quizz-de-noel-c" : "/quizz-de-noel-f"}
        noindex
      />

      {phase !== "avant" && (
        <a
          href="/studio-janvier"
          className="block text-center text-[13px] font-semibold py-2.5 px-4"
          style={{ background: JV.or, color: JV.nuit }}
        >
          La vente privée est ouverte : découvre l'offre Nouvel An →
        </a>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden text-white" style={{ background: `radial-gradient(120% 90% at 20% 0%, ${JV.bordeaux} 0%, ${JV.nuit} 60%)` }}>
        <StarField />
        <JanvierHeader onDark />
        <div className="relative z-10 max-w-[1120px] mx-auto px-[5%] pt-6 pb-16 md:pt-10 md:pb-24 grid md:grid-cols-[1.1fr_0.9fr] gap-12 md:gap-16 items-center">
          <div className="text-center md:text-left">
            <span
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] ring-1"
              style={{ color: JV.orClair, borderColor: JV.or, boxShadow: `inset 0 0 0 1px ${JV.or}55` }}
            >
              <Sparkle size={10} /> Liste VIP · vente privée
            </span>
            <Kicker className="mt-6">Mon cadeau de Noël pour toi</Kicker>
            <h1 className="mt-2 font-display font-black tracking-tighter leading-[0.92] text-[clamp(2.4rem,7vw,4.6rem)]">
              TA LECTURE VISAGE
              <br />
              <span style={{ color: JV.orClair }}>EN VIDÉO,</span> PAR MOI
            </h1>
            <p className="mt-6 text-white/80 text-[16px] md:text-[18px] leading-relaxed max-w-[520px] mx-auto md:mx-0">
              Fais ton quiz visage et rejoins ma liste VIP. Le {JANV_DRAW_DATE_LABEL},{" "}
              <strong className="text-white">{JANV_DRAW_WINNERS} chanceuses</strong> reçoivent
              leur lecture visage personnalisée en vidéo. Toutes les autres reçoivent une
              routine pour leur visage.
            </p>
            <div className="mt-8 flex flex-col items-center md:items-start gap-3">
              <QuizButton onOpen={openQuiz} label="Je fais mon quiz et j'entre dans le tirage" />
              <p className="text-white/55 text-[12.5px]">
                Gratuit · 3 minutes · sans obligation d'achat
              </p>
            </div>
          </div>

          <GoldArch
            src="/laury-hero.webp"
            alt="Laury, coach YoGyFace, sourit, le menton dans les mains"
            className="mx-auto w-[78%] max-w-[380px] aspect-[3/4]"
          />
        </div>
      </section>

      {/* Bandeau dates */}
      <section className="px-[5%] py-5" style={{ background: JV.or, color: JV.nuit }}>
        <div className="max-w-[1000px] mx-auto flex flex-col md:flex-row items-center justify-center gap-2 md:gap-8 text-center font-display font-bold uppercase tracking-[0.08em] text-[13px] md:text-[14px]">
          <span>27 déc · tirage au sort</span>
          <Sparkle size={10} className="hidden md:block" />
          <span>28 déc 9h · vente privée</span>
          <Sparkle size={10} className="hidden md:block" />
          <span>5 jan minuit · fin de l'offre</span>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="px-[5%] py-16 md:py-24" style={{ background: JV.creme }}>
        <div className="max-w-[1080px] mx-auto">
          <div className="text-center mb-12">
            <Kicker color={JV.bordeaux}>Comment ça marche</Kicker>
            <h2 className="mt-1 font-display font-black tracking-tighter text-[clamp(1.8rem,4.4vw,3rem)] leading-none" style={{ color: JV.nuit }}>
              3 DATES À RETENIR
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4 md:gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="relative rounded-3xl bg-white p-7 md:p-8 shadow-[0_10px_30px_rgba(63,10,31,0.06)] ring-1 ring-[#5C1230]/5">
                <div className="flex items-center gap-3 mb-5">
                  <span
                    className="grid place-items-center w-10 h-10 rounded-full font-display font-black text-[17px] text-white"
                    style={{ background: JV.bordeaux }}
                  >
                    {s.n}
                  </span>
                  <span className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: JV.or }}>
                    {s.when}
                  </span>
                </div>
                <h3 className="font-display font-black text-[20px] tracking-tight mb-2" style={{ color: JV.nuit }}>
                  {s.title}
                </h3>
                <p className="text-gris text-[15px] leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* La lecture visage */}
      <section className="px-[5%] py-16 md:py-24 bg-white">
        <div className="max-w-[1080px] mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div className="order-2 md:order-1">
            <Kicker color={JV.bordeaux}>Ce que tu peux gagner</Kicker>
            <h2 className="mt-1 font-display font-black tracking-tighter text-[clamp(1.8rem,4.2vw,2.8rem)] leading-[0.95]" style={{ color: JV.nuit }}>
              UNE VIDÉO RIEN QUE POUR TOI
            </h2>
            <p className="mt-5 text-gris text-[16px] leading-relaxed">
              Pas une vidéo générique : je regarde ton visage et je te parle, à toi.
            </p>
            <ul className="mt-6 space-y-3">
              {LECTURE.map((l) => (
                <li key={l} className="flex gap-3 text-[15.5px] text-noir/85">
                  <Sparkle size={14} className="mt-1 shrink-0" style={{ color: JV.or }} />
                  {l}
                </li>
              ))}
            </ul>
            <p className="mt-6 rounded-2xl px-5 py-4 text-[14.5px] leading-relaxed" style={{ background: JV.rose, color: JV.nuit }}>
              <strong>Important :</strong> seules les inscrites de la liste VIP participent au tirage
              et reçoivent leur vidéo ou leur routine.
            </p>
          </div>
          <div className="order-1 md:order-2 relative">
            <div className="relative mx-auto max-w-[420px] aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_30px_60px_rgba(63,10,31,0.18)]">
              <img src="/laury-expertise.webp" alt="Laury dans son studio, à côté d'un modèle des muscles du visage" className="h-full w-full object-cover object-top" />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/60 to-transparent text-white">
                <p className="font-serif italic text-[20px]">« Coucou, j'ai regardé ton visage… »</p>
              </div>
            </div>
            <Sparkle size={26} className="absolute -top-4 left-6" style={{ color: JV.or }} />
          </div>
        </div>
      </section>

      {/* Laury */}
      <section className="relative overflow-hidden px-[5%] py-16 md:py-20 text-white" style={{ background: JV.nuit }}>
        <StarField className="opacity-60" />
        <div className="relative z-10 max-w-[860px] mx-auto text-center">
          <img src="/laury-profil.webp" alt="" className="mx-auto w-20 h-20 rounded-full object-cover ring-2" style={{ borderColor: JV.or, boxShadow: `0 0 0 2px ${JV.or}` }} />
          <p className="mt-6 font-serif italic text-[clamp(1.3rem,3vw,1.8rem)] leading-snug text-white/90">
            « J'aide les femmes à retrouver un visage qui leur ressemble, sans
            aiguille. Cette fin d'année, j'ai envie de faire un vrai cadeau à celles qui me suivent. »
          </p>
          <p className="mt-4 text-[14px] uppercase tracking-[0.16em]" style={{ color: JV.orClair }}>
            Laury, ta coach 🍃
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-white/70 text-[13px]">
            <TrustpilotStars size={14} /> 1200+ femmes accompagnées
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="px-[5%] py-16 md:py-20 text-center" style={{ background: JV.creme }}>
        <Kicker color={JV.bordeaux}>Le tirage a lieu le {JANV_DRAW_DATE_LABEL}</Kicker>
        <h2 className="mt-1 font-display font-black tracking-tighter text-[clamp(1.8rem,4.4vw,3rem)] leading-none" style={{ color: JV.nuit }}>
          INSCRIS-TOI AVANT
        </h2>
        {phase === "avant" && (
          <div className="mt-8">
            <p className="text-gris text-[14px] mb-3">Ouverture de la vente privée dans :</p>
            <Countdown target={JANV_SALES_START} tone="light" />
          </div>
        )}
        <div className="mt-9 flex justify-center">
          <QuizButton onOpen={openQuiz} label="Je fais mon quiz" />
        </div>
        <p className="mt-5 text-gris/70 text-[12px] max-w-[520px] mx-auto">
          Tirage au sort gratuit et sans obligation d'achat, parmi les inscrites de la liste VIP.
          Les gagnantes sont prévenues par email.
        </p>
      </section>

      <FunnelFooter />
      {quizOpen && <JanvierQuiz variant={variant} lead={lead} onClose={() => setQuizOpen(false)} />}
    </>
  );
}
