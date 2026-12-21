import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SEO from "../components/SEO";
import FunnelFooter from "../components/funnel-footer";
import { captureEvent } from "../lib/analytics";
import { isValidEmail } from "../lib/stripe-checkout";
import { waitlistEmailFromSearch, waitlistPrenomFromSearch } from "../lib/waitlist";
import { JANV_SALES_START } from "../lib/janvier-launch";
import { Countdown, GoldArch, JV, JanvierHeader, Kicker, Sparkle, StarField, useMounted } from "../components/janvier-ui";

/**
 * Liste VIP en 1 clic, pour les leads qui ont déjà reçu leur lecture visage
 * (champs C1_*). Lien AC : /vip-janvier-1clic?email=%EMAIL%&prenom=%FIRSTNAME%
 * Pas de quiz, pas de promesse d'une 2e vidéo. L'inscription part du navigateur
 * (les scanners de liens des messageries n'exécutent pas le JS).
 */
async function enroll(email, prenom) {
  const res = await fetch("/api/janvier/vip", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, prenom, source: "1clic" }),
  });
  if (!res.ok) throw new Error("vip");
}

const NEXT = [
  ["lundi 28 décembre, 9h", "La vente privée s'ouvre. Tu reçois le lien en premier, par email."],
  ["jusqu'au 5 janvier", "Le prix Nouvel An de YoGyFace STUDIO, pour passer de ta lecture visage à ton programme."],
];

export default function VipJanvier1Clic() {
  const [searchParams] = useSearchParams();
  const mounted = useMounted();
  const fromLink = mounted ? waitlistEmailFromSearch(searchParams) : "";
  const prenom = mounted ? waitlistPrenomFromSearch(searchParams) : "";
  // 'idle' au 1er rendu (SSG), puis pending → done | error | ask (pas d'email dans le lien).
  const [status, setStatus] = useState("idle");
  const [typed, setTyped] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (!mounted || started.current) return;
    started.current = true;
    if (!fromLink) {
      setStatus("ask");
      return;
    }
    setStatus("pending");
    enroll(fromLink, prenom)
      .then(() => {
        captureEvent("janv_vip_1clic");
        setStatus("done");
      })
      .catch(() => setStatus("error"));
  }, [mounted, fromLink, prenom]);

  const submit = async (e) => {
    e.preventDefault();
    if (!isValidEmail(typed)) return;
    setStatus("pending");
    try {
      await enroll(typed.trim(), prenom);
      captureEvent("janv_vip_1clic");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  const hello = prenom ? `${prenom}, ` : "";

  return (
    <>
      <SEO
        title="Ta place VIP est réservée"
        description="Liste VIP YoGyFace : vente privée du 28 décembre."
        path="/vip-janvier-1clic"
        noindex
      />
      <section
        className="relative overflow-hidden text-white min-h-[92vh]"
        style={{ background: `radial-gradient(120% 90% at 80% 0%, ${JV.bordeaux} 0%, ${JV.nuit} 62%)` }}
      >
        <StarField />
        <JanvierHeader onDark />
        <div className="relative z-10 max-w-[1080px] mx-auto px-[5%] pt-6 pb-16 md:pt-12 grid md:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
          <div className="text-center md:text-left">
            {status === "done" || status === "idle" || status === "pending" ? (
              <>
                <span
                  className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: JV.nuit, background: JV.or }}
                >
                  {status === "done" ? "✓ C'est noté" : "Un instant…"}
                </span>
                <Kicker className="mt-6">{hello}ta place est réservée</Kicker>
                <h1 className="mt-2 font-display font-black tracking-tighter leading-[0.92] text-[clamp(2.3rem,6.6vw,4.3rem)]">
                  TU ES SUR MA
                  <br />
                  <span style={{ color: JV.orClair }}>LISTE VIP</span>
                </h1>
                <p className="mt-6 text-white/80 text-[16px] md:text-[18px] leading-relaxed max-w-[540px] mx-auto md:mx-0">
                  Ta lecture visage, je te l'ai déjà faite avant l'atelier. Pas besoin de
                  refaire le quiz : tu sais déjà ce que ton visage demande. Maintenant, on
                  passe à l'action ensemble.
                </p>
              </>
            ) : status === "ask" ? (
              <>
                <Kicker>Rejoins ma liste VIP</Kicker>
                <h1 className="mt-2 font-display font-black tracking-tighter leading-[0.92] text-[clamp(2.1rem,6vw,3.8rem)]">
                  UN CLIC ET C'EST FAIT
                </h1>
                <p className="mt-5 text-white/80 text-[16px] leading-relaxed max-w-[520px] mx-auto md:mx-0">
                  Indique l'adresse email où tu reçois mes messages.
                </p>
                <form onSubmit={submit} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-[520px] mx-auto md:mx-0">
                  <input
                    type="email"
                    required
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    placeholder="ton@email.fr"
                    className="flex-1 rounded-full px-5 py-3.5 text-noir text-[15px] outline-none ring-2 ring-transparent focus:ring-[#D1A256]"
                  />
                  <button
                    type="submit"
                    className="rounded-full px-6 py-3.5 font-display font-bold text-[15px]"
                    style={{ background: JV.or, color: JV.nuit }}
                  >
                    Je rejoins la liste
                  </button>
                </form>
              </>
            ) : (
              <>
                <Kicker>Oups</Kicker>
                <h1 className="mt-2 font-display font-black tracking-tighter text-[clamp(2rem,5.6vw,3.4rem)] leading-[0.95]">
                  ÇA N'A PAS MARCHÉ
                </h1>
                <p className="mt-5 text-white/80 text-[16px] leading-relaxed max-w-[520px] mx-auto md:mx-0">
                  Réessaie dans un instant, ou réponds simplement à mon email : je t'ajoute à la
                  main. Tu peux aussi m'écrire à{" "}
                  <a href="mailto:contact@yogyface.fr" className="underline" style={{ color: JV.orClair }}>
                    contact@yogyface.fr
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("ask")}
                  className="mt-6 rounded-full px-6 py-3.5 font-display font-bold text-[15px]"
                  style={{ background: JV.or, color: JV.nuit }}
                >
                  Réessayer
                </button>
              </>
            )}

            <div className="mt-10 space-y-3 max-w-[540px] mx-auto md:mx-0 text-left">
              {NEXT.map(([when, text]) => (
                <div key={when} className="flex gap-4 rounded-2xl bg-white/[0.06] ring-1 ring-white/10 px-5 py-4">
                  <Sparkle size={16} className="mt-1 shrink-0" style={{ color: JV.or }} />
                  <div>
                    <p className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: JV.orClair }}>
                      {when}
                    </p>
                    <p className="text-white/85 text-[15px] leading-relaxed">{text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <p className="text-white/55 text-[13px] mb-3">Ouverture de la vente privée dans :</p>
              <div className="md:flex md:justify-start">
                <Countdown target={JANV_SALES_START} />
              </div>
            </div>
          </div>

          <GoldArch
            src="/laury-livres.webp"
            alt="Laury sourit, le menton dans les mains, appuyée sur des livres"
            className="mx-auto w-[72%] max-w-[340px] aspect-[3/4]"
          />
        </div>
      </section>
      <FunnelFooter />
    </>
  );
}
